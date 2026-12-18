export const AFFILIATE_COOKIE = "az_ref";

/** Fixed referral code for admin/staff product shares (no partner commission). */
export const ADMIN_SHARE_CODE = "AZADMIN";

export function normalizeAffiliateCode(raw: string): string | null {
  const c = raw.trim().toUpperCase();
  return /^[A-Za-z0-9]{6,12}$/.test(c) ? c : null;
}

export function isAdminShareCode(raw: string | null | undefined): boolean {
  return normalizeAffiliateCode(String(raw ?? "")) === ADMIN_SHARE_CODE;
}
