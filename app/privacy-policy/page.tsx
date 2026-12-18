import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import { indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/privacy-policy");

export const metadata: Metadata = indexedPageMetadata("/privacy-policy");

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/privacy-policy",
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pb-4 sm:pb-6">
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      <div className="mt-2.5 space-y-3 text-gray-600 dark:text-gray-300">{children}</div>
    </div>
  );
}

function Clause({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p>
      <span className="font-semibold text-midnight_text dark:text-white">{id}</span> {children}
    </p>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC} path="/privacy-policy">
      <JsonLd data={structuredData} />
      <div className="theme-gradient-bg px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold text-white sm:mb-4 sm:px-4 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Your data stays protected
            </span>
            <p className="mb-3 text-2xl font-bold text-white xs:text-3xl sm:mb-4 sm:text-4xl md:text-5xl">
              Privacy Policy
            </p>
          </div>
        </div>
      </div>

      <section className="px-4 py-12 dark:bg-darkmode sm:px-6 sm:py-16 lg:py-20">
        <div className="container mx-auto w-full min-w-0 max-w-full md:max-w-screen-md lg:max-w-screen-xl">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:border-dark_border dark:bg-darklight sm:p-10 lg:p-12">
            <p className="mb-6 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary sm:mb-8 sm:px-4 sm:text-sm">
              Effective Date: December 2026
            </p>
            <div className="space-y-10 text-base leading-relaxed text-midnight_text dark:text-gray-200 sm:space-y-12 sm:text-[17px]">
              <Section title="1. Introduction">
                <Clause id="1.1">
                  Apni Zaroorat, a registered partnership firm based in Jaipur, Rajasthan (&quot;Apni Zaroorat&quot;, &quot;Firm&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), is committed to protecting personal and financial data in accordance with the Information Technology Act, 2000, the IT Rules, 2021, and the Digital Personal Data Protection (DPDP) Act, 2023.
                </Clause>
                <Clause id="1.2">
                  This Privacy Policy explains how we collect, process, store, share, and safeguard information when you use apnizaroorat.com, our mobile web applications, WhatsApp channels, or partner portal (collectively, the &quot;Platform&quot;) for loan or credit card facilitation and Non-Life/Health POS insurance inquiry forwarding, or when you register as a Channel Partner or Referral Connector.
                </Clause>
              </Section>

              <Section title="2. Information We Collect">
                <Clause id="2.1">From Loan and Credit Card Customers:</Clause>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Identity and Contact Information:</span> Full name, date of birth, gender, PAN, mobile number, email address, and residential or office address.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Employment, Business, and Financial Records:</span> Employment type, employer or business name, monthly income or turnover, salary slips, bank statements, Income Tax Returns (ITR), Form 26AS, GST returns, existing loan obligations, property details (for Home Loans and LAP), and vehicle or RC details (for Vehicle Loans and Car Refinance).
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">KYC and Banking Verification:</span> We do not collect or store unmasked Aadhaar numbers. Where identity proof is required for offline facilitation, only Masked Aadhaar (with the first eight digits hidden) is accepted. Digital e-KYC, DigiLocker, or Account Aggregator (AA) verification journeys are completed directly on the respective Bank or NBFC&apos;s official platform.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Excluded Information:</span> We never collect or store net-banking passwords, ATM or UPI PINs, transaction OTPs, or credit and debit card CVV numbers.
                  </li>
                </ul>
                <Clause id="2.2">
                  From Channel Partners and Referral Connectors: We collect full name, mobile number, email address, city, profession or business category, PAN, GST registration (if applicable), bank account details matching the verified PAN or GST entity name, address proof (such as Masked Aadhaar or business registration), video or selfie verification records where required, and statutory payout and TDS records.
                </Clause>
                <Clause id="2.3">
                  Technical, Device, and Measurement Data: We automatically log IP address, browser type, device metadata, and access timestamps for security, fraud prevention, and consent audit records. We may also use cookies, Google Ads, Meta Pixel, or Google Tag Manager to measure the performance of our own marketing campaigns. We do not display third-party banner advertisements on the Platform. You may manage or disable cookies through your browser settings.
                </Clause>
              </Section>

              <Section title="3. Purpose of Processing">
                <p>We use collected information solely for lawful operational purposes:</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>Assessing indicative eligibility and transmitting applications to suitable RBI-regulated Banks, NBFCs, HFCs, and authorized lending aggregators.</li>
                  <li>Facilitating soft or hard credit bureau checks upon your explicit consent.</li>
                  <li>Communicating application updates, document requirements, and support via call, SMS, WhatsApp, or email.</li>
                  <li>Conducting partner KYC, processing referral payouts, filing TDS returns, and maintaining statutory accounts.</li>
                  <li>Recording technical consent logs (date, timestamp, IP address, and policy version) as proof of explicit consent.</li>
                  <li>Detecting fraud, preventing document tampering, and complying with Anti-Money Laundering (AML) and Indian tax laws.</li>
                </ul>
              </Section>

              <Section title="4. Data Sharing and Third-Party Disclosures">
                <Clause id="4.1">
                  Apni Zaroorat does not sell or rent personal data to third-party telemarketers or unrelated marketing agencies.
                </Clause>
                <Clause id="4.2">As a financial intermediary, we disclose information on a need-to-know basis only to:</Clause>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Regulated Lending Entities:</span> RBI-registered Banks, NBFCs, and HFCs for evaluating and processing your requested credit product.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Authorized Lending Aggregators and Channel Distributors:</span> Verified national lending distribution partners bound by confidentiality and data-protection obligations, solely for logging and facilitating your application with lenders.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Authorized Insurance Servicing Partner:</span> Where you voluntarily submit a Non-Life or Health POS insurance inquiry, your contact and basic inquiry details are shared solely with Gaurav Patel (Individual POSP, ID: SIBPOS20281) and Square Insurance Brokers Private Limited for policy consultation and issuance.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Technology and Communication Providers:</span> Cloud hosting, database, verification API, and communication service providers operating under confidentiality agreements.
                  </li>
                  <li>
                    <span className="font-semibold text-midnight_text dark:text-white">Legal and Regulatory Authorities:</span> Courts, tax authorities, Cyber Crime or law enforcement agencies, and the RBI where mandated by law.
                  </li>
                </ul>
              </Section>

              <Section title="5. Data Storage, Security, and Retention">
                <Clause id="5.1">
                  Security and Data Localization: We maintain industry-standard safeguards, including SSL/TLS encryption and role-based access controls. Core application, KYC, and financial records are hosted on secure servers located in India. Certain third-party messaging or campaign analytics tools (such as WhatsApp Business API, Google Ads, or Meta Pixel) may process limited technical or messaging metadata in accordance with applicable Indian cross-border data norms.
                </Clause>
                <Clause id="5.2">
                  Retention Policy: Personal data and supporting documents are retained only for the duration required to complete loan facilitation, lender verification, post-disbursement compliance, Risk Control Unit (RCU) audits, or early-default review windows. Once operational and audit periods conclude, raw supporting copies are deleted or anonymized, while consent logs, GST invoices, TDS records, and legal-defense records are retained for periods mandated under Indian tax and statutory laws.
                </Clause>
              </Section>

              <Section title="6. Your Privacy Rights">
                <Clause id="6.1">
                  Under applicable Indian data protection laws (including the DPDP Act, 2023), you may request access to your personal data, correction of inaccurate details, or withdrawal of consent for promotional communications or ongoing processing. Withdrawing consent during an active application may halt further processing.
                </Clause>
                <Clause id="6.2">
                  Account and Data Deletion: You may request deletion of your account and personal data through{" "}
                  <Link href="/delete-account/" className="font-semibold text-primary hover:underline">
                    https://apnizaroorat.com/delete-account
                  </Link>
                  , via the in-app &quot;Delete Account&quot; option (where available), or by writing to{" "}
                  <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">
                    grievance@apnizaroorat.com
                  </a>
                  , subject to mandatory statutory, tax, anti-fraud, and lender audit retention requirements.
                </Clause>
                <Clause id="6.3">
                  Lender-Held Data: Personal or financial records already transmitted to a Bank, NBFC, or Lending Partner prior to a deletion request remain governed by that lender&apos;s own privacy and statutory retention policies.
                </Clause>
              </Section>

              <Section title="7. Children's Privacy and Policy Updates">
                <Clause id="7.1">
                  The Platform is intended solely for individuals aged 18 years and above. We do not knowingly collect personal data from minors.
                </Clause>
                <Clause id="7.2">
                  We may update this Privacy Policy periodically to reflect operational or regulatory changes. The revised policy takes effect upon publication on this page with an updated effective date.
                </Clause>
              </Section>

              <Section title="8. Data Grievance Officer">
                <p>For privacy inquiries, consent withdrawal, or deletion requests, please contact:</p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Grievance Officer: Atul Kumar</li>
                  <li>
                    Email:{" "}
                    <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">
                      grievance@apnizaroorat.com
                    </a>
                  </li>
                  <li>
                    Phone:{" "}
                    <a href="tel:9251283215" className="font-semibold text-primary hover:underline">
                      9251283215
                    </a>
                  </li>
                  <li>Working Hours: Monday to Friday, 10:00 AM to 6:00 PM IST (excluding public holidays)</li>
                  <li>Registered Address: Subhash Chowk, Tripoliya Bazar, Jaipur, Rajasthan 302002</li>
                </ul>
                <p>
                  All privacy grievances and deletion requests shall be acknowledged within 24 hours of receipt and resolved within 15 days from the date of receipt in accordance with applicable Indian IT Rules.
                </p>
              </Section>
            </div>
          </div>
        </div>
      </section>
    </SeoSnippetSource>
  );
}
