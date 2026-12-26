import type { SubmenuItem } from "@/app/types/layout/menu";

const MENU_GIFS: Record<string, string> = {
  "personal-loan": "/images/loans/personal-loan-white.gif",
  "home-loan": "/images/loans/home-loan-white.gif",
  "balance-transfer-topup": "/images/loans/balance-transfer-white.gif?v=1",
  "car-loan": "/images/loans/car-loan-white.gif?v=12",
  "vehicle-loan": "/images/loans/car-loan-white.gif?v=12",
  "loan-against-car": "/images/loans/loan-against-car-white.gif?v=3",
  "business-loan": "/images/loans/business-loan-white.gif",
  insurance: "/images/loans/insurance-white.gif?v=4",
  "credit-card": "/images/loans/credit-card-white.gif?v=4",
};

export function submenuGifSrc(item: SubmenuItem): string {
  const slug = (item.slug ?? "").toLowerCase();
  if (MENU_GIFS[slug]) return MENU_GIFS[slug];
  const label = item.label.toLowerCase();
  if (label.includes("personal")) return MENU_GIFS["personal-loan"];
  if (label.includes("balance transfer") || label.includes("top-up") || label.includes("top up")) return MENU_GIFS["balance-transfer-topup"];
  if (label.includes("home")) return MENU_GIFS["home-loan"];
  if (label.includes("against car")) return MENU_GIFS["loan-against-car"];
  if (label.includes("vehicle loan") || label.includes("car loan")) return MENU_GIFS["vehicle-loan"];
  if (label.includes("business")) return MENU_GIFS["business-loan"];
  if (label.includes("insurance")) return MENU_GIFS.insurance;
  if (label.includes("credit")) return MENU_GIFS["credit-card"];
  return MENU_GIFS["personal-loan"];
}

export default function ServiceSubmenuIcon({ item }: { item: SubmenuItem }) {
  const bigger =
    (item.slug ?? "").toLowerCase() === "balance-transfer-topup" ||
    item.label.toLowerCase().includes("balance transfer");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={submenuGifSrc(item)}
      alt={item.label}
      width={40}
      height={40}
      className={bigger ? "h-11 w-11 object-contain" : "h-9 w-9 object-contain"}
    />
  );
}
