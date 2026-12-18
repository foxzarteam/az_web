import { NextResponse } from "next/server";
import { nestApiBase } from "@/app/lib/server/nestBase";
import { allowRateLimitedAction, clientIpFromRequest } from "@/app/lib/security/rateLimit";
import { toPublicClientError } from "@/app/lib/publicClientError";

export const runtime = "nodejs";

/** Public multistep apply (partner website) → Nest multipart panel-apply. */
export async function POST(request: Request) {
  const base = nestApiBase();
  if (!base) {
    return NextResponse.json({ success: false, error: "API not configured" }, { status: 503 });
  }

  const ip = clientIpFromRequest(request);
  if (!allowRateLimitedAction(`public:panel-apply:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid form data." }, { status: 400 });
  }

  if (ip && ip !== "unknown") {
    form.set("clientIp", ip.slice(0, 45));
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (ip && ip !== "unknown") {
    headers["x-az-client-ip"] = ip.slice(0, 45);
    headers["x-forwarded-for"] = ip.slice(0, 45);
    headers["x-real-ip"] = ip.slice(0, 45);
  }

  try {
    const res = await fetch(`${base}/api/leads/panel-apply`, {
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
      const raw = data.message ?? data.error ?? "Could not submit application.";
      return NextResponse.json(
        {
          success: false,
          error: toPublicClientError(raw, "Could not submit application."),
          message: toPublicClientError(raw, "Could not submit application."),
          field: data.field,
          code: data.code,
        },
        { status: res.ok ? 400 : res.status },
      );
    }
    return NextResponse.json({ success: true, data: data.data }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Cannot reach API" }, { status: 503 });
  }
}
