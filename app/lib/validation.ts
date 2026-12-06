import { MOBILE_VALIDATION } from "@/app/config/constants";

export function validateMobileNumber(mobile: string): { isValid: boolean; error?: string } {
  const digits = mobile.replace(/\D/g, "");

  if (digits.length !== MOBILE_VALIDATION.MIN_LENGTH) {
    return {
      isValid: false,
      error: `Please enter a valid ${MOBILE_VALIDATION.MIN_LENGTH}-digit mobile number.`,
    };
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      isValid: false,
      error: "Mobile number must start with 6, 7, 8, or 9.",
    };
  }

  return { isValid: true };
}

export function sanitizeMobileInput(input: string): string {
  return input.replace(/\D/g, "").slice(0, MOBILE_VALIDATION.MAX_LENGTH);
}

/** Last 10 digits; strips a leading 91 country code when present. */
export function tenDigitMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length >= 10) return digits.slice(-10);
  return "";
}
