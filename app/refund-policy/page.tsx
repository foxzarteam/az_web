import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page unavailable",
  robots: { index: false, follow: false },
};

export default function RefundPolicyPage() {
  return (
    <section className="bg-white px-4 pb-16 pt-28 dark:bg-darkmode sm:px-6 sm:pt-32">
      <div className="container mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-bold text-midnight_text dark:text-white sm:text-3xl">This page is not published.</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray sm:text-base">
          The refund policy is not part of this website.
        </p>
        <Link href="/" className="mt-6 inline-flex font-semibold text-primary hover:underline">
          Back to home
        </Link>
        </div>
      </section>
  );
}
