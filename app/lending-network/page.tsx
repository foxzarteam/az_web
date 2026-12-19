import type { Metadata } from "next";
import Link from "next/link";
import CtaBanner from "@/app/about/components/cta-banner";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import { indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

const PATH = "/lending-network";
const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy(PATH);

function PartnerIcon({ kind }: { kind: "bank" | "company" }) {
  if (kind === "bank") {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
        <path d="M4 10.5 12 5l8 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M6.5 10.5V17M10 10.5V17M14 10.5V17M17.5 10.5V17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M4.5 17h15M3.5 19.5h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
      <path d="M5 20V6.5A1.5 1.5 0 0 1 6.5 5h6A1.5 1.5 0 0 1 14 6.5V20" stroke="currentColor" strokeWidth="1.8" />
      <path d="M14 10h3.5A1.5 1.5 0 0 1 19 11.5V20" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 8.5h3M8 12h3M8 15.5h3M3.5 20h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const GROUPS: { title: string; icon: "bank" | "company"; names: string[] }[] = [
  {
    title: "Private & Foreign Banks",
    icon: "bank",
    names: [
      "HDFC Bank",
      "ICICI Bank",
      "Axis Bank",
      "Kotak Mahindra Bank",
      "IDFC FIRST Bank",
      "IndusInd Bank",
      "YES Bank",
      "Federal Bank",
      "RBL Bank",
      "DCB Bank",
      "IDBI Bank",
      "HSBC",
      "Karur Vysya Bank",
      "Karnataka Bank",
    ],
  },
  {
    title: "Public Sector Banks",
    icon: "bank",
    names: [
      "State Bank of India",
      "Bank of Baroda",
      "Punjab National Bank",
      "Canara Bank",
      "Union Bank of India",
      "Bank of India",
      "Indian Bank",
      "Bank of Maharashtra",
      "Punjab & Sind Bank",
    ],
  },
  {
    title: "Small Finance Banks",
    icon: "bank",
    names: ["AU Small Finance Bank", "Ujjivan Small Finance Bank", "Unity Small Finance Bank"],
  },
  {
    title: "NBFCs & Housing Finance Companies (HFCs)",
    icon: "company",
    names: [
      "Bajaj Finserv",
      "Tata Capital",
      "Piramal Finance",
      "Chola Finance",
      "L&T Finance",
      "Aditya Birla Finance",
      "Shriram Finance",
      "Godrej Capital",
      "LIC Housing Finance",
      "PNB Housing Finance",
      "Aavas Financiers",
      "Aadhar Housing Finance",
      "Home First Finance",
      "Vastu Housing Finance",
      "Hero Housing Finance",
      "Hero FinCorp",
      "Sammaan Capital",
      "Poonawalla Fincorp",
      "Muthoot Finance",
      "SMFG India Credit",
      "IIFL Finance",
      "UGRO Capital",
      "WeRize",
      "Clix Capital",
      "Capri Global",
      "NeoGrowth",
      "Lendingkart",
      "Indifi",
      "LoanTap",
      "PaySense",
      "Credila",
      "Avanse",
      "Auxilo",
      "Propelld",
      "ART Housing Finance",
      "Arka Fincap",
      "FatakPay",
      "Prefr",
      "Privo",
      "Zype",
      "MoneyWide",
      "Digikredit",
    ],
  },
];

export const metadata: Metadata = indexedPageMetadata(PATH, {
  image: "/images/og-default.jpg",
  imageAlt: "Apni Zaroorat lending network",
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: PATH,
  image: "/images/og-default.jpg",
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Our Lending Network", path: PATH },
  ],
});

export default function LendingNetworkPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="theme-gradient-bg px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-2xl font-bold text-white xs:text-3xl sm:text-4xl md:text-5xl">
              Our Lending Network
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              Loan facilitation across RBI-regulated banks, NBFCs, and housing finance companies. The lender decides the offer.
            </p>
          </div>
        </div>
      </div>
      <section className="bg-[linear-gradient(180deg,#f3f1ff_0%,#fff8f3_100%)] px-4 py-10 dark:bg-darkmode sm:px-6 sm:py-14">
        <div className="container mx-auto max-w-6xl space-y-10">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="theme-gradient-text mb-4 inline-block text-base font-bold sm:text-lg">{group.title}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {group.names.map((name) => (
                  <li key={name}>
                    <Link
                      href="/products/"
                      className="flex min-h-[4.75rem] items-center justify-center gap-2.5 rounded-2xl border border-[#cfc6ff] bg-white px-3.5 py-3.5 text-left text-sm font-semibold leading-snug text-slate-800 shadow-[0_8px_22px_rgba(66,54,251,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#FF7E29] hover:shadow-[0_12px_28px_rgba(255,126,41,0.16)] dark:border-[#4236FB]/50 dark:bg-darklight dark:text-white"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4236FB] to-[#FF7E29] text-white">
                        <PartnerIcon kind={group.icon} />
                      </span>
                      <span className="min-w-0 flex-1">{name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-white px-4 pb-4 dark:bg-darkmode sm:px-6" aria-label="Network disclosure">
        <div className="container mx-auto max-w-6xl">
          <div className="rounded-2xl border border-[#cfc6ff] bg-[#f7f5ff] px-4 py-4 text-sm leading-relaxed text-slate-700 dark:border-[#4236FB]/40 dark:bg-darklight dark:text-gray-200 sm:px-6 sm:py-5 sm:text-[15px]">
            <p>
              <span className="font-bold text-midnight_text dark:text-white">Network Disclosure:</span>{" "}
              Apni Zaroorat is a registered Direct Sales Agent (DSA) and loan facilitation firm, not a Bank, NBFC, or HFC. The institutions listed above represent our direct lending tie-ups as well as RBI-regulated lenders accessible through our authorized national lending distribution networks. Availability of specific lenders depends on borrower eligibility, product category, and serviceable pincode. All institution names, brands, and logos belong strictly to their respective owners.
            </p>
          </div>
        </div>
      </section>
      <PageGuide {...PAGE_GUIDES["/lending-network"]} />
      <CtaBanner
        title="Ready to check your best loan option?"
        description="Compare loan options across leading RBI-regulated Banks & NBFCs — zero upfront fee, clean digital process."
        primaryHref="/products/home-loan/"
        primaryLabel="Balance Transfer / Home Loan"
        secondaryHref="/check-eligibility/"
        secondaryLabel="Check Loan Eligibility"
      />
    </SeoSnippetSource>
  );
}
