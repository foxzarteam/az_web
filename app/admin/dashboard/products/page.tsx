import { fetchAdminServices } from "@/app/lib/admin/fetchServices";
import { getAdminSession, isAdminRole, isCrmAdminRole } from "@/app/lib/admin/session";
import { redirect } from "next/navigation";
import ServicesTable from "./ServicesTable";

export default async function AdminServicesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const services = await fetchAdminServices();
  const canEdit = isCrmAdminRole(session.role);

  return (
    <main className="p-4 sm:p-5 lg:p-6">
      <p className="mb-1 text-sm text-gray dark:text-gray-400">
        {services.length === 0
          ? "No categories yet."
          : `${services.length} categor${services.length === 1 ? "y" : "ies"} found.`}
      </p>
      <ServicesTable
        initialServices={services}
        canEdit={canEdit}
        canDelete={canEdit && isAdminRole(session.role)}
      />
    </main>
  );
}
