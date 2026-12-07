import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCustomerSession } from "@/app/lib/customer/session";
import { buildPageMetadata } from "@/app/lib/seo";
import CustomerLoginForm from "./CustomerLoginForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Check Personal Loan Application Status | Apni Zaroorat",
  description:
    "Log in with your mobile number to check personal loan or insurance application status on Apni Zaroorat. Secure customer access only.",
  path: "/customer/login",
  absoluteTitle: true,
  noIndex: true,
});

export default async function CustomerLoginPage() {
  const session = await getCustomerSession();
  if (session) redirect("/customer/dashboard");

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-gradient-to-br from-light via-white to-[#e4eefc] px-4 pb-12 pt-24 sm:pb-16 sm:pt-28 md:pb-20 md:pt-32 dark:from-[#040810] dark:via-[#0a1424] dark:to-[#060a12]">
      <CustomerLoginForm />
    </main>
  );
}
