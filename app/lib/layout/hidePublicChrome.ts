export function hidePublicChrome(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = pathname.replace(/\/+$/, "") || "/";
  // Login + partner onboarding keep the public header, footer, and WhatsApp number
  if (
    path === "/admin/login" ||
    path === "/partner/login" ||
    path === "/customer/login" ||
    path === "/partner/kyc" ||
    path === "/partner/waiting"
  ) {
    return false;
  }
  return path.startsWith("/admin") || path.startsWith("/partner") || path.startsWith("/customer");
}
