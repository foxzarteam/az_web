import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession, isAgentRole } from "@/app/lib/admin/session";
import { fetchPartnerKycStatus } from "@/app/lib/partner/partnerHome";
import CheckKycStatusButton from "./CheckKycStatusButton";

export default async function PartnerWaitingPage() {
  const session = await getAdminSession();
  if (!session) redirect("/partner/login");
  if (!isAgentRole(session.role)) redirect("/admin/dashboard");
  const status = await fetchPartnerKycStatus();
  if (status === "approved") redirect("/partner/dashboard");
  if (status === "pending") redirect("/partner/kyc");

  const rejected = status === "rejected";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 pt-24 sm:pt-28 md:pt-32">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, rgba(59,130,246,0.18), transparent 42%), radial-gradient(circle at 85% 80%, rgba(16,185,129,0.16), transparent 40%), radial-gradient(circle at 50% 0%, rgba(99,102,241,0.12), transparent 35%)",
        }}
      />
      <div
        className={`relative w-full max-w-md overflow-hidden rounded-3xl border p-8 text-center shadow-xl ${
          rejected
            ? "border-rose-200 bg-gradient-to-b from-rose-50 via-white to-orange-50 shadow-rose-100"
            : "border-indigo-200/80 bg-gradient-to-b from-indigo-50 via-white to-emerald-50 shadow-indigo-100"
        }`}
      >
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg ${
            rejected
              ? "bg-gradient-to-br from-rose-500 to-orange-500 shadow-rose-300/50"
              : "bg-gradient-to-br from-indigo-500 via-blue-500 to-emerald-500 shadow-indigo-300/50"
          }`}
        >
          {rejected ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="10" />
              <path d="m15 9-6 6M9 9l6 6" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          )}
        </div>
        <p
          className={`mt-5 text-xs font-semibold uppercase tracking-[0.18em] ${
            rejected ? "text-rose-600" : "text-indigo-600"
          }`}
        >
          Partner onboarding
        </p>
        <span
          className={`mt-3 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
            rejected ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"
          }`}
        >
          {rejected ? "Not approved" : "Under review"}
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          {rejected ? "KYC not approved" : "KYC under review"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {rejected
            ? "Admin rejected the documents. Upload a clear set again to continue."
            : "Your documents were submitted. You will get portal access after admin approval."}
        </p>
        {rejected ? (
          <Link
            href="/partner/kyc"
            className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-400/30 hover:from-rose-600 hover:to-orange-600"
          >
            Update documents
          </Link>
        ) : (
          <div>
            <CheckKycStatusButton />
            <p className="mt-3 text-xs text-slate-500">You can close this page and log in later.</p>
          </div>
        )}
      </div>
    </main>
  );
}
