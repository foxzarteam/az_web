import { redirect } from "next/navigation";
import { getAdminSession, isAgentRole } from "@/app/lib/admin/session";
import PartnerMyWebsite from "./PartnerMyWebsite";

export default async function PartnerMyWebsitePage() {
  const session = await getAdminSession();
  if (!session) redirect("/partner/login");
  if (!isAgentRole(session.role)) redirect("/admin/dashboard");

  return (
    <main className="p-4 sm:p-5 lg:p-6">
      <PartnerMyWebsite code={String(session.code ?? "").trim()} />
    </main>
  );
}
