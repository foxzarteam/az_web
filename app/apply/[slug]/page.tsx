import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PartnerApplyForm from "@/app/partner/dashboard/apply/PartnerApplyForm";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { buildPageMetadata } from "@/app/lib/seo";

export const dynamic = "force-dynamic";

const ALLOWED_SLUGS = new Set([
  "personal-loan",
  "home-loan",
  "vehicle-loan",
  "business-loan",
  "balance-transfer-topup",
  "loan-against-car",
  "credit-card",
  "insurance",
]);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const clean = String(slug ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  return buildPageMetadata({
    title: "Apply",
    description: "Complete your Apni Zaroorat application.",
    path: `/apply/${clean}`,
    noIndex: true,
  });
}

export default async function PublicPartnerApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const clean = String(slug ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  if (!ALLOWED_SLUGS.has(clean)) notFound();

  const ref = normalizeAffiliateCode(String(query.ref ?? ""));
  if (!ref) {
    // Partner form needs a valid referral code; send plain visitors to the public product page.
    redirect(`/products/${encodeURIComponent(clean)}/`);
  }

  return (
    <main className="bg-[#F5F7FB] dark:bg-darkmode">
      <PartnerApplyForm mode="public" />
    </main>
  );
}
