"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLoanSelection } from "@/app/components/products/loans/loanSelection";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { goToPublicProductApply, publicProductApplyHref } from "@/app/lib/affiliate/refCookie";

function pagePath(path: string) {
  const clean = path.split("?")[0].split("#")[0];
  if (clean.length > 1 && clean.endsWith("/")) return clean.slice(0, -1);
  return clean;
}

const LOAN_CARDS = [
  { slug: "personal-loan", label: "Personal Loan", src: "/images/loans/personal-loan-white.gif", srcOnWhite: "/images/loans/personal-loan-white.gif", href: "/products/personal-loan/" },
  { slug: "home-loan", label: "Home Loan", src: "/images/loans/home-loan-white.gif", srcOnWhite: "/images/loans/home-loan-white.gif", href: "/products/home-loan/" },
  { slug: "vehicle-loan", label: "Vehicle Loan", src: "/images/loans/car-loan-white.gif?v=12", srcOnWhite: "/images/loans/car-loan-white.gif?v=12", href: "/products/vehicle-loan/" },
  { slug: "business-loan", label: "Business Loan", src: "/images/loans/business-loan-white.gif", srcOnWhite: "/images/loans/business-loan-white.gif", href: "/products/business-loan/" },
  { slug: "balance-transfer-topup", label: "Balance Transfer & Top-Up", src: "/images/loans/balance-transfer-white.gif?v=1", srcOnWhite: "/images/loans/balance-transfer-white.gif?v=1", href: "/products/balance-transfer-topup/" },
  { slug: "loan-against-car", label: "Loan Against Car", src: "/images/loans/loan-against-car-white.gif?v=3", srcOnWhite: "/images/loans/loan-against-car-white.gif?v=3", href: "/products/loan-against-car/" },
  { slug: "credit-card", label: "Credit Card", src: "/images/loans/credit-card-white.gif?v=4", srcOnWhite: "/images/loans/credit-card-white.gif?v=4", href: "/products/credit-card/" },
  { slug: "insurance", label: "Insurance", src: "/images/loans/insurance-white.gif?v=4", srcOnWhite: "/images/loans/insurance-white.gif?v=4", href: "/products/insurance/" },
] as const;

export default function LoanCategories({
  className = "!py-10 lg:!py-14",
  showInsurance = false,
  showApply = false,
  softBg = false,
  whiteIcons = false,
  hideHeading = false,
  embedded = false,
  headingAs = "h2",
}: {
  className?: string;
  showInsurance?: boolean;
  showApply?: boolean;
  softBg?: boolean;
  /** Use the white-background GIFs inside the cards. */
  whiteIcons?: boolean;
  hideHeading?: boolean;
  headingAs?: "h1" | "h2";
  /** Sit in the form column, same width as the apply form. */
  embedded?: boolean;
}) {
  const selection = useLoanSelection();
  const pathname = usePathname();
  const cards = LOAN_CARDS;
  const pathSlug = cards.find((item) => pagePath(item.href) === pagePath(pathname || ""))?.slug ?? null;
  const selectedSlug = pathSlug ?? selection?.slug ?? null;
  const gridClass = "lg:grid-cols-4";
  /** Path-derived so SSR href matches client (middle-click / no-JS keep attribution). */
  const partnerRef =
    normalizeAffiliateCode(pathname?.match(/^\/r\/([A-Za-z0-9]{6,12})\/?$/i)?.[1] ?? "") ?? "";

  const HeadingTag = headingAs;
  const heading = hideHeading ? null : (
    <div className={embedded ? "mb-4 text-center sm:mb-5" : "mb-8 text-center sm:mb-10"}>
      <HeadingTag
        id="loan-categories-heading"
        className={
          embedded
            ? "text-lg font-bold text-midnight_text dark:text-white sm:text-xl md:text-2xl"
            : "text-xl font-bold text-midnight_text dark:text-white sm:text-2xl md:text-3xl"
        }
      >
        {showInsurance ? (
          <>
            Pick any one as per <span className="theme-gradient-text">your need</span>.
          </>
        ) : (
          <>
            Select the Right Loan for <span className="theme-gradient-text">You</span>
          </>
        )}
      </HeadingTag>
    </div>
  );

  const list = (
    <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${gridClass}`}>
      {cards.map((item) => {
        const selected = item.slug === selectedSlug;
        const cardBg = softBg || whiteIcons ? "bg-white" : "bg-[#EEF0FF]";
        const cardEdge = whiteIcons ? "border border-[#E8ECF2]" : "";
        const imageSrc = (softBg || whiteIcons) && "srcOnWhite" in item ? item.srcOnWhite : item.src;
        const biggerIcon = item.slug === "balance-transfer-topup";
        return (
          <li key={item.slug} className="h-full">
            {selection ? (
              <Link
                href={item.href}
                aria-current={selected ? "page" : undefined}
                className={`flex h-full w-full flex-col items-center rounded-2xl p-[2px] text-center transition duration-300 ${
                  selected
                    ? "-translate-y-1 bg-[linear-gradient(90deg,#4236FB_0%,#4236FB_42%,#FF7E29_100%)] shadow-[0_16px_34px_rgba(66,54,251,0.22)]"
                    : "bg-transparent hover:-translate-y-0.5"
                }`}
              >
                <span className={`relative flex h-full w-full flex-col items-center rounded-[14px] px-3 py-3 sm:px-4 sm:py-4 ${cardBg} ${cardEdge}`}>
                  {selected ? (
                    <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[linear-gradient(90deg,#4236FB,#FF7E29)] text-white shadow-[0_4px_10px_rgba(66,54,251,0.35)]">
                      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
                        <path d="M3.5 8.2 6.4 11l6.1-6.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageSrc}
                    alt=""
                    width={240}
                    height={240}
                    decoding="async"
                    className={biggerIcon ? "h-24 w-24 object-contain sm:h-28 sm:w-28" : "h-20 w-20 object-contain sm:h-24 sm:w-24"}
                  />
                  <p className="mt-2 text-xs font-semibold leading-snug text-midnight_text sm:text-sm">{item.label}</p>
                </span>
              </Link>
            ) : (
              <div className="flex h-full w-full flex-col items-center rounded-2xl bg-transparent p-[2px] text-center">
                <span className={`relative flex h-full w-full flex-col items-center rounded-[14px] px-3 py-4 sm:px-4 sm:py-5 ${cardBg} ${cardEdge}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageSrc}
                    alt=""
                    width={240}
                    height={240}
                    decoding="async"
                    className={biggerIcon ? "h-28 w-28 object-contain sm:h-32 sm:w-32" : "h-24 w-24 object-contain sm:h-28 sm:w-28"}
                  />
                  <p className="mt-3 text-xs font-semibold leading-snug text-midnight_text sm:text-sm">{item.label}</p>
                  {showApply ? (
                    <a
                      href={publicProductApplyHref(item.href, partnerRef || undefined)}
                      onClick={(event) => {
                        event.preventDefault();
                        goToPublicProductApply(item.href);
                      }}
                      className="btn-gradient btn-shine mt-4 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-white shadow-[0_8px_18px_rgba(66,54,251,0.28)] sm:min-h-10 sm:text-sm"
                    >
                      Apply Now
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden>
                        <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ) : null}
                </span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  if (embedded) {
    return (
      <div className={`w-full min-w-0 ${className}`} aria-labelledby={hideHeading ? undefined : "loan-categories-heading"}>
        {heading}
        {list}
      </div>
    );
  }

  return (
    <section
      id="products"
      className={`${softBg ? "bg-[#F5F7FB]" : "bg-white"} dark:bg-darkmode ${className}`}
      aria-labelledby={hideHeading ? undefined : "loan-categories-heading"}
      aria-label={hideHeading ? "Loan and insurance options" : undefined}
    >
      <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
        {heading}
        {list}
      </div>
    </section>
  );
}
