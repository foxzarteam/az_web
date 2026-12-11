import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import { indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

const PATH = "/partner-terms";
const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy(PATH);

export const metadata: Metadata = indexedPageMetadata(PATH);

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: PATH,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Partner Terms", path: PATH },
  ],
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pb-4 sm:pb-6">
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      <div className="mt-2.5 space-y-3 text-gray-600 dark:text-gray-300">{children}</div>
    </div>
  );
}

export default function PartnerTermsPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="theme-gradient-bg px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-2xl font-bold text-white xs:text-3xl sm:text-4xl md:text-5xl">Partner Terms</p>
          </div>
        </div>
      </div>
      <section className="px-4 py-12 dark:bg-darkmode sm:px-6 sm:py-16 lg:py-20">
        <div className="container mx-auto w-full min-w-0 max-w-full md:max-w-screen-md lg:max-w-screen-xl">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:border-dark_border dark:bg-darklight sm:p-10 lg:p-12">
            <div className="space-y-10 text-base leading-relaxed text-midnight_text dark:text-gray-200 sm:space-y-12 sm:text-[17px]">
              <Section title="1. Who these terms cover">
                <p>
                  These Partner Terms apply to direct sales agents and financial partners who refer loan and credit card applications through Apni Zaroorat. By using the partner tools or submitting a referral, you also agree to the{" "}
                  <Link href="/terms-and-conditions/" className="font-semibold text-primary hover:underline">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy/" className="font-semibold text-primary hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </Section>
              <Section title="2. Platform role">
                <p>
                  Apni Zaroorat is a Direct Sales Agent (DSA) and loan facilitation firm. It is not a Bank, NBFC, or HFC. A partner may introduce an applicant. The lending institution decides eligibility, the offer, and the approval.
                </p>
              </Section>
              <Section title="3. No upfront fee from borrowers">
                <p>
                  Loan processing on this platform does not charge the borrower an upfront fee. Partners must not ask an applicant for an advance payment, cash deposit, or processing fee in the name of Apni Zaroorat.
                </p>
              </Section>
              <Section title="4. Applicant information">
                <p>
                  Share only information the applicant has agreed to provide for the application. Use of that information follows the Privacy Policy.
                </p>
              </Section>
            </div>
          </div>
        </div>
      </section>
    </SeoSnippetSource>
  );
}
