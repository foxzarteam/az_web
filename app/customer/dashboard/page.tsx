import { cache } from "react";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/app/lib/customer/session";
import { fetchLeadsByMobile } from "@/app/lib/customer/leadsByMobile";
import CustomerApplicationsTable from "./CustomerApplicationsTable";

const getApplicationsCached = cache(async (mobile: string) => fetchLeadsByMobile(mobile));

export default async function CustomerDashboardPage() {
  const session = await getCustomerSession();
  if (!session) redirect("/customer/login");

  const applications = await getApplicationsCached(session.sub);
  const name = session.name || applications[0]?.full_name || "Customer";

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-[#1B2A6B]/10 bg-gradient-to-r from-[#1B2A6B]/[0.10] via-white to-[#A5B4FC]/30 px-5 py-5 shadow-sm sm:px-7 sm:py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B2A6B]">
          My application
        </p>
        <h1 className="mt-1 text-2xl font-bold text-midnight_text sm:text-3xl">
          Hello, {name.split(" ")[0] || name}
        </h1>
      </div>

      <CustomerApplicationsTable initialApplications={applications} />
    </div>
  );
}
