import { NextResponse } from "next/server";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { proxyPublicToNest } from "@/app/lib/server/proxyPublicNest";

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code: raw } = await context.params;
  const code = normalizeAffiliateCode(raw ?? "");
  if (!code) {
    return NextResponse.json({ success: false, error: "Invalid code" }, { status: 400 });
  }
  return proxyPublicToNest(request, `/api/users/public/partner/${encodeURIComponent(code)}`, {
    fallbackError: "Partner not found.",
    rateKey: "affiliate-partner",
    max: 40,
    windowMs: 60_000,
    timeoutMs: 5000,
  });
}
