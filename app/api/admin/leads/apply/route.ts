import { NextResponse } from "next/server";
import {
  getAdminSession,
  isAgentRole,
  isCrmAdminRole,
} from "@/app/lib/admin/session";
import { adminInternalHeaders } from "@/app/lib/admin/adminInternalKey";
import { nestApiBase } from "@/app/lib/server/nestBase";
import { clientIpFromRequest } from "@/app/lib/security/rateLimit";

export const runtime = "nodejs";

/** Forward multi-step apply FormData (fields + documents) to Nest. */
export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || (!isCrmAdminRole(session.role) && !isAgentRole(session.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const base = nestApiBase();
  if (!base) {
    return NextResponse.json({ error: "API not configured" }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  // Real browser IP — Nest must not see the AWS/BFF host as the applicant.
  const visitorIp = clientIpFromRequest(request);
  if (visitorIp && visitorIp !== "unknown") {
    form.set("clientIp", visitorIp.slice(0, 45));
  }

  // json=false so Content-Type is unset and fetch can set multipart boundary.
  const headers: Record<string, string> = {
    ...(adminInternalHeaders(false, {
      sub: session.sub,
      email: session.email,
      role: session.role,
    }) as Record<string, string>),
  };
  if (visitorIp && visitorIp !== "unknown") {
    headers["x-az-client-ip"] = visitorIp.slice(0, 45);
    headers["x-forwarded-for"] = visitorIp.slice(0, 45);
    headers["x-real-ip"] = visitorIp.slice(0, 45);
  }

  try {
    const res = await fetch(`${base}/api/leads/admin/apply`, {
      method: "POST",
      headers,
      body: form,
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      data?: unknown;
      error?: string;
      message?: string;
      field?: string;
      code?: string;
    };
    if (!res.ok || data.success === false) {
      return NextResponse.json(
        {
          error: data.message ?? data.error ?? "Could not submit application.",
          field: data.field,
          code: data.code,
        },
        { status: res.ok ? 400 : res.status },
      );
    }
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Cannot reach API" }, { status: 503 });
  }
}
