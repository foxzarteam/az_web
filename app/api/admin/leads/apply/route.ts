import { NextResponse } from "next/server";
import {
  getAdminSession,
  isAgentRole,
  isCrmAdminRole,
} from "@/app/lib/admin/session";
import { adminInternalHeaders } from "@/app/lib/admin/adminInternalKey";
import { nestApiBase } from "@/app/lib/server/nestBase";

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

  // json=false so Content-Type is unset and fetch can set multipart boundary.
  const headers = adminInternalHeaders(false, {
    sub: session.sub,
    email: session.email,
    role: session.role,
  });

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
