export function hidePublicChrome(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = pathname.replace(/\/+$/, "") || "/";
  // Login, partner onboarding, and the public partner-terms page keep the header and footer.
  // /partner-terms must stay public: it also starts with "/partner".
  if (
    path === "/admin/login" ||
    path === "/partner/login" ||
    path === "/customer/login" ||
    path === "/partner/kyc" ||
    path === "/partner/waiting" ||
    path === "/partner-terms"
  ) {
    return false;
  }
  return path.startsWith("/admin") || path.startsWith("/partner") || path.startsWith("/customer");
}
