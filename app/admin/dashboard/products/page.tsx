import { fetchAdminServices } from "@/app/lib/admin/fetchServices";
import { getAdminSession, isAdminRole, isAgentRole, isCrmAdminRole } from "@/app/lib/admin/session";
import { ADMIN_SHARE_CODE } from "@/app/lib/affiliate/refCookie";
import { redirect } from "next/navigation";
import ServicesTable from "./ServicesTable";

export default async function AdminServicesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const services = await fetchAdminServices();
  const canEdit = isCrmAdminRole(session.role);
  const shareCode = isAgentRole(session.role)
    ? String(session.code ?? "").trim()
    : String(session.code ?? "").trim() || ADMIN_SHARE_CODE;

  return (
    <main className="p-4 sm:p-5 lg:p-6">
      <ServicesTable
        initialServices={services}
        canEdit={canEdit}
        canDelete={canEdit && isAdminRole(session.role)}
        shareCode={shareCode}
      />
    </main>
  );
}
