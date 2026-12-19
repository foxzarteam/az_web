import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Delete Account",
  description:
    "Request deletion of your Apni Zaroorat account and personal data by emailing grievance@apnizaroorat.com.",
  path: "/delete-account",
  noIndex: true,
});

export default function DeleteAccountPage() {
  return (
    <section className="bg-white px-4 pb-16 pt-28 dark:bg-darkmode sm:px-6 sm:pt-32">
      <div className="container mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold text-midnight_text dark:text-white sm:text-3xl">Delete account</h1>
        <p className="mt-4 text-base leading-relaxed text-gray dark:text-gray-300">
          To request deletion of your account and personal data, email{" "}
          <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">
            grievance@apnizaroorat.com
          </a>{" "}
          from the mobile number or email on your application. Requests are acknowledged within 24 hours and resolved within 15 days, subject to statutory, tax, anti-fraud, and lender audit records that must be kept.
        </p>
        <p className="mt-3 text-base leading-relaxed text-gray dark:text-gray-300">
          Records already sent to a bank, NBFC, or lending partner stay under that lender&apos;s own privacy policy.
        </p>
        <Link href="/privacy-policy/" className="mt-6 inline-flex font-semibold text-primary hover:underline">
          Read the Privacy Policy
        </Link>
      </div>
    </section>
  );
}
