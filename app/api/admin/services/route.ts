import { NextResponse } from "next/server";
import { proxyAdminToNest } from "@/app/lib/admin/proxyAdminNest";
import { requireCrmAdminSession } from "@/app/lib/admin/requireAdminRole";

export async function GET() {
  const session = await requireCrmAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return proxyAdminToNest({
    session,
    nestPath: "/api/services/admin/all",
    method: "GET",
    fallbackError: "Could not load products.",
  });
}

export async function POST(request: Request) {
  const session = await requireCrmAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  return proxyAdminToNest({
    session,
    nestPath: "/api/services/admin",
    method: "POST",
    body,
    fallbackError: "Could not create category.",
    successStatus: 201,
    passThroughError: true,
  });
}
