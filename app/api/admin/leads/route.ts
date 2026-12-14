import { NextResponse } from "next/server";
import { proxyAdminToNest } from "@/app/lib/admin/proxyAdminNest";
import {
  getAdminSession,
  isAgentRole,
  isCrmAdminRole,
} from "@/app/lib/admin/session";
import { clientIpFromRequest } from "@/app/lib/security/rateLimit";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || (!isCrmAdminRole(session.role) && !isAgentRole(session.role))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body && typeof body === "object") {
    const payload = body as Record<string, unknown>;
    if (isAgentRole(session.role)) payload.status = "pending";
    const visitorIp = clientIpFromRequest(request);
    if (visitorIp && visitorIp !== "unknown") payload.clientIp = visitorIp.slice(0, 45);
  }

  return proxyAdminToNest({
    session,
    nestPath: "/api/leads/admin",
    method: "POST",
    body,
    fallbackError: "Create failed",
    successStatus: 201,
    clientIp: clientIpFromRequest(request),
  });
}
