import { NextResponse } from "next/server";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { fetchPublicPartner } from "@/app/lib/server/fetchPublicPartner";
import { allowRateLimitedAction, clientIpFromRequest } from "@/app/lib/security/rateLimit";

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code: raw } = await context.params;
  const code = normalizeAffiliateCode(raw ?? "");
  if (!code) {
    return NextResponse.json({ success: false, error: "Invalid code" }, { status: 400 });
  }

  const ip = clientIpFromRequest(request);
  if (!allowRateLimitedAction(`affiliate-partner:${ip}`, 40, 60_000)) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  const partner = await fetchPublicPartner(code);
  if (partner === "unavailable") {
    return NextResponse.json({ success: false, error: "Cannot reach API" }, { status: 503 });
  }
  if (!partner) {
    return NextResponse.json({ success: false, error: "Partner not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: partner });
}
