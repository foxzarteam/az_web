import { redirect } from "next/navigation";
import { getAdminSession, isAgentRole } from "@/app/lib/admin/session";
import { ADMIN_SHARE_CODE } from "@/app/lib/affiliate/refCookie";
import { partnerHomePath } from "@/app/lib/partner/partnerHome";
import AdminDashboardShell from "./AdminDashboardShell";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (isAgentRole(session.role)) redirect(await partnerHomePath());

  return (
    <AdminDashboardShell
      role={session.role}
      basePath="/admin"
      partnerCode={String(session.code ?? "").trim() || ADMIN_SHARE_CODE}
    >
      {children}
    </AdminDashboardShell>
  );
}
