import type { ServiceSliderCard } from "@/app/lib/services/types";
import { isIndividualLoanSlug } from "@/app/lib/services/allowedProducts";
import type { SubmenuItem } from "@/app/types/layout/menu";

/** Same loan page, separate URLs so each loan can be indexed. */
const LOAN_ALIAS_MENU: SubmenuItem[] = [
  { label: "Personal Loan", href: "/products/personal-loan/", slug: "personal-loan" },
  { label: "Home Loan", href: "/products/home-loan/", slug: "home-loan" },
  { label: "Vehicle Loan", href: "/products/vehicle-loan/", slug: "vehicle-loan" },
  { label: "Loan Against Car", href: "/products/loan-against-car/", slug: "loan-against-car" },
  { label: "Business Loan", href: "/products/business-loan/", slug: "business-loan" },
];

/** Shown in nav/footer when the services API is unreachable. */
const LOAN_MENU_ITEM: SubmenuItem = { label: "Loan", href: "/products/loans/", slug: "loans" };
const INSURANCE_MENU_ITEM: SubmenuItem = { label: "Insurance", href: "/products/insurance/", slug: "insurance" };
const CREDIT_CARD_MENU_ITEM: SubmenuItem = {
  label: "Credit Card",
  href: "/products/credit-card/",
  slug: "credit-card",
};
const BALANCE_TRANSFER_MENU_ITEM: SubmenuItem = {
  label: "Balance Transfer & Top-Up",
  href: "/products/balance-transfer-topup/",
  slug: "balance-transfer-topup",
};

export const FALLBACK_PRODUCT_SUBMENU: SubmenuItem[] = [
  ...LOAN_ALIAS_MENU,
  INSURANCE_MENU_ITEM,
  CREDIT_CARD_MENU_ITEM,
  BALANCE_TRANSFER_MENU_ITEM,
];

function isBalanceTransfer(slug: string | undefined, title: string): boolean {
  const s = (slug ?? "").trim().toLowerCase();
  const t = title.trim().toLowerCase();
  return s.includes("balance-transfer") || s.includes("balance_transfer") || t.includes("balance transfer");
}

export function serviceCardsToSubmenu(cards: ServiceSliderCard[], includeLoanHub = false): SubmenuItem[] {
  const mapped = cards.flatMap((c) => {
    const slug =
      c.href.replace(/^\/products\//, "").replace(/\/$/, "") || undefined;
    if (
      isBalanceTransfer(slug, c.title) ||
      (slug &&
        (isIndividualLoanSlug(slug) ||
          slug === "loans" ||
          slug === "insurance" ||
          slug === "credit-card" ||
          slug === "loan-against-car" ||
          slug === "balance-transfer-topup" ||
          slug === "used-car-loan"))
    ) {
      return [];
    }
    const href = c.href.endsWith("/") || c.href.includes("#") ? c.href : `${c.href}/`;
    return [{ label: c.title, href, slug }];
  });
  const creditCardFromApi = cards.find((c) => c.href.replace(/\/+$/, "").endsWith("/credit-card"));
  const creditCard = creditCardFromApi
    ? {
        label: creditCardFromApi.title || CREDIT_CARD_MENU_ITEM.label,
        href: "/products/credit-card/",
        slug: "credit-card",
      }
    : CREDIT_CARD_MENU_ITEM;
  const loans = includeLoanHub ? [...LOAN_ALIAS_MENU, LOAN_MENU_ITEM] : LOAN_ALIAS_MENU;
  const insuranceFromApi = cards.find((c) => c.href.replace(/\/+$/, "").endsWith("/insurance"));
  const insurance = insuranceFromApi
    ? {
        label: insuranceFromApi.title || INSURANCE_MENU_ITEM.label,
        href: "/products/insurance/",
        slug: "insurance",
      }
    : INSURANCE_MENU_ITEM;
  return [...loans, insurance, creditCard, ...mapped, BALANCE_TRANSFER_MENU_ITEM];
}
