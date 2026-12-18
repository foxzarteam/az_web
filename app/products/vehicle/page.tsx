import type { Metadata } from "next";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import { buildPageMetadata } from "@/app/lib/seo";
import VehicleLanding from "./VehicleLanding";

const PAGE_TITLE = "Vehicle Loan & Vehicle Insurance | Apni Zaroorat";
const PAGE_DESC =
  "Apply for a vehicle loan or vehicle insurance for a car, taxi, tractor, or commercial vehicle. Start online with Apni Zaroorat.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/products/vehicle",
  absoluteTitle: true,
  noIndex: true,
  image: "/images/og-default.jpg",
  imageAlt: "Vehicle loan and vehicle insurance with Apni Zaroorat",
});

export default function VehicleAdsPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC} showRelated={false}>
      <VehicleLanding />
    </SeoSnippetSource>
  );
}
