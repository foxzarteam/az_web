import { NextResponse } from "next/server";
import {
  getAdminSession,
  isAgentRole,
  isCrmAdminRole,
} from "@/app/lib/admin/session";
import { adminInternalHeaders } from "@/app/lib/admin/adminInternalKey";
import { nestApiBase } from "@/app/lib/server/nestBase";

export const runtime = "nodejs";

/** Proxy lead document download from Nest (admin/partner). */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session || (!isCrmAdminRole(session.role) && !isAgentRole(session.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const leadId = String(id ?? "").trim();
  if (!leadId) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const url = new URL(request.url);
  const field = String(url.searchParams.get("field") ?? "").trim();
  const index = String(url.searchParams.get("index") ?? "").trim();
  if (!field || !/^\d+$/.test(index)) {
    return NextResponse.json({ error: "Invalid document request" }, { status: 400 });
  }

  const base = nestApiBase();
  if (!base) {
    return NextResponse.json({ error: "API not configured" }, { status: 503 });
  }

  const headers = adminInternalHeaders(false, {
    sub: session.sub,
    email: session.email,
    role: session.role,
  });

  try {
    const qs = new URLSearchParams({ field, index });
    const res = await fetch(
      `${base}/api/leads/admin/${encodeURIComponent(leadId)}/documents?${qs}`,
      { headers, cache: "no-store" },
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      return NextResponse.json(
        { error: data.message ?? data.error ?? "Document not found" },
        { status: res.status },
      );
    }

    const bytes = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || "application/octet-stream";
    const disposition = res.headers.get("content-disposition") || 'attachment; filename="file"';
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": disposition,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Cannot reach API" }, { status: 503 });
  }
}

/** Upload/replace documents for a lead (multipart). Merges into existing file_data. */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session || (!isCrmAdminRole(session.role) && !isAgentRole(session.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const leadId = String(id ?? "").trim();
  if (!leadId) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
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

  const headers: Record<string, string> = {
    ...(adminInternalHeaders(false, {
      sub: session.sub,
      email: session.email,
      role: session.role,
    }) as Record<string, string>),
  };

  try {
    const res = await fetch(`${base}/api/leads/admin/${encodeURIComponent(leadId)}/documents`, {
      method: "POST",
      headers,
      body: form,
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      documents?: unknown;
      error?: string;
      message?: string;
    };
    if (!res.ok || data.success === false) {
      return NextResponse.json(
        { error: data.message ?? data.error ?? "Could not update documents." },
        { status: res.ok ? 400 : res.status },
      );
    }
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Cannot reach API" }, { status: 503 });
  }
}
