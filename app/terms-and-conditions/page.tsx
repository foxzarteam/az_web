import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import { indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/terms-and-conditions");

export const metadata: Metadata = indexedPageMetadata("/terms-and-conditions");

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/terms-and-conditions",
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

export default function TermsAndConditionsPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC} path="/terms-and-conditions">
      <JsonLd data={structuredData} />
      <div className="theme-gradient-bg px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold text-white sm:mb-4 sm:px-4 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Terms of Use
            </span>
            <p className="mb-3 text-2xl font-bold text-white xs:text-3xl sm:mb-4 sm:text-4xl md:text-5xl">
              Terms and Conditions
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
              <Section title="1. Introduction and Acceptance">
                <Clause id="1.1">
                  These Terms and Conditions (&quot;Terms&quot;) constitute an electronic record under the Information Technology Act, 2000 and the rules framed thereunder. They govern your access to and use of the website apnizaroorat.com, mobile web applications, WhatsApp communication channels, and related digital services (collectively, the &quot;Platform&quot;) operated by Apni Zaroorat, a registered partnership firm having its principal place of business in Jaipur, Rajasthan, India (&quot;Apni Zaroorat&quot;, &quot;Firm&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
                </Clause>
                <Clause id="1.2">
                  By accessing the Platform or submitting an inquiry, you (&quot;User&quot; or &quot;Customer&quot;) confirm that you have read, understood, and agreed to be bound by these Terms and our{" "}
                  <Link href="/privacy-policy/" className="font-semibold text-primary hover:underline">
                    Privacy Policy
                  </Link>
                  . If you do not agree with any part of these Terms, you must discontinue using the Platform immediately.
                </Clause>
              </Section>

              <Section title="2. Nature of Services and Platform Role">
                <Clause id="2.1">
                  Apni Zaroorat operates as a financial lead-generation, Direct Sales Agent (DSA), and loan facilitation platform. The Firm is not a Bank, Non-Banking Financial Company (NBFC), Housing Finance Company (HFC), or Insurance Company. We do not directly lend money, accept public deposits, underwrite insurance policies, or guarantee the sanction of any credit facility.
                </Clause>
                <Clause id="2.2">
                  We facilitate applications for Personal Loans, Home Loans, Balance Transfer and Top-Up Loans, Loan Against Property (LAP), Business Loans, Vehicle Loans, Car Refinance, Credit Cards, and other credit facilities by connecting applicants with Reserve Bank of India (RBI) regulated Banks, NBFCs, HFCs, and authorized lending aggregators or channel distributors (collectively, &quot;Lending Partners&quot;).
                </Clause>
                <Clause id="2.3">
                  Non-Life &amp; Health Insurance Inquiries: Inquiries for eligible Non-Life and Health Point of Sales (POS) insurance products (such as Motor, Travel, Personal Accident, and standard POS Health plans) submitted on the Platform are forwarded to Gaurav Patel (Individual POSP, POS ID: SIBPOS20281, authorized by Square Insurance Brokers Private Limited strictly under IRDAI POS Guidelines) and the authorized servicing team of Square Insurance Brokers Private Limited. Apni Zaroorat Partnership Firm does not act as a Web Aggregator, compare insurer quotes, provide insurance advice, or collect insurance premiums; all consultations, policy issuances, and claims are handled solely by Square Insurance Brokers Private Limited and the respective IRDAI-regulated Insurance Companies.
                </Clause>
                <Clause id="2.4">
                  Third-Party Lender Listings: Names, logos, and trademarks of Banks, NBFCs, and HFCs displayed on the Platform represent regulated financial institutions whose products may be facilitated through our direct tie-ups or authorized national lending distribution networks. Display of any institution&apos;s name does not imply direct employment, joint venture, or exclusive agency unless explicitly stated, and all trademarks belong strictly to their respective owners.
                </Clause>
              </Section>

              <Section title="3. User Eligibility and Accuracy of Information">
                <Clause id="3.1">
                  To use the Platform, you must be a resident of India, at least 18 years of age, and legally competent to enter into a binding contract under the Indian Contract Act, 1872.
                </Clause>
                <Clause id="3.2">
                  You are solely responsible for the accuracy, completeness, and authenticity of all personal, KYC, income, employment, business, vehicle, and property records submitted by you. Submitting forged, altered, or fabricated documents (including edited bank statements, salary slips, or tax returns), or applying on behalf of another individual without their explicit authorization, is prohibited and may result in immediate rejection, suspension of access, and reporting to Lending Partners, fraud-monitoring agencies, or law enforcement authorities.
                </Clause>
              </Section>

              <Section title="4. Consent for Credit Verification and Communication">
                <Clause id="4.1">
                  By submitting an inquiry on the Platform, you authorize Apni Zaroorat and its Lending Partners to obtain and verify your credit information from RBI-licensed Credit Information Companies (CICs), including TransUnion CIBIL, Experian, Equifax, and CRIF High Mark. Preliminary eligibility assessments may involve a soft credit inquiry, whereas formal loan or credit card applications submitted to Banks or NBFCs will trigger a hard credit inquiry by the respective lender, which may impact your credit score.
                </Clause>
                <Clause id="4.2">
                  You consent to receive application updates, document requests, eligibility options, and service communications from Apni Zaroorat and its Lending Partners via phone call, SMS, WhatsApp, or email, overriding your registration on the National Do Not Call (NDNC) or DND registry. You may opt out of promotional messages at any time by writing to{" "}
                  <a href="mailto:support@apnizaroorat.com" className="font-semibold text-primary hover:underline">
                    support@apnizaroorat.com
                  </a>
                  .
                </Clause>
              </Section>

              <Section title="5. Fees and Anti-Fraud Notice">
                <Clause id="5.1">
                  Apni Zaroorat does not charge any upfront fee, cash payment, file charge, or personal UPI or bank transfer from customers for loan processing or approval.
                </Clause>
                <Clause id="5.2">
                  For unsecured products (such as Personal Loans, Business Loans, and Credit Cards), no upfront cash or login fee is payable to Apni Zaroorat or any associate. Applicable processing fees or statutory charges are collected or deducted solely by the respective Bank or NBFC as specified in their official Sanction Letter and Key Fact Statement (KFS).
                </Clause>
                <Clause id="5.3">
                  For secured products (such as Home Loans, LAP, and Vehicle Loans), any lender-mandated processing fee, legal or technical valuation charge, or stamp duty must be paid directly to the respective Bank or NBFC through their official payment channels, and never in cash or to any personal account.
                </Clause>
                <Clause id="5.4">
                  If any person claiming to represent Apni Zaroorat demands cash or a transfer to a personal account in exchange for loan approval, do not make any payment and report the incident immediately to{" "}
                  <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">
                    grievance@apnizaroorat.com
                  </a>
                  . The Firm shall not be liable for unauthorized payments made in contravention of this clause.
                </Clause>
              </Section>

              <Section title="6. Loan Parameters, Disclaimers, and Representative Example">
                <Clause id="6.1">
                  Final approval, rejection, sanctioned amount, Rate of Interest (ROI), Loan-to-Value (LTV), processing charges, and repayment tenure are determined solely by the respective Bank or NBFC under its internal credit, legal, technical, and underwriting policies. Apni Zaroorat shall not be liable for any rejection, partial sanction, or disbursement delay.
                </Clause>
                <Clause id="6.2">
                  The lending partner sets the repayment tenure after eligibility. Apni Zaroorat does not facilitate short-term payday loans with a repayment tenure of less than 60 days. On this Platform, personal loan applications are accepted from ₹1,00,000 to ₹50,00,000; home, business and balance-transfer applications from ₹1,00,000 to ₹1,00,00,000; and vehicle loan / loan-against-car applications from ₹1,00,000 to ₹1,00,00,000, unless a product page shows a narrower range. Final sanction may differ.
                </Clause>
                <Clause id="6.3">
                  Indicative APR: Annual Percentage Rates (APR) for loans generally range from 8.35% p.a. to 36% p.a., depending on the product category, borrower profile, and lender policy. Credit Card interest rates and fees are governed by the issuing bank&apos;s Most Important Terms and Conditions (MITC).
                </Clause>
                <Clause id="6.4">
                  Representative Cost Example (For Illustration Only): On an unsecured loan of ₹1,00,000 at 14% p.a. (reducing balance) for a tenure of 12 months, assuming a processing fee of ₹2,000 plus 18% GST (₹360): the approximate monthly EMI is ₹8,979, total interest payable is ₹7,745, total loan repayment is ₹1,07,745, total cost of credit (inclusive of processing fee and GST) is ₹1,10,105, and the effective APR is approximately 18.58% p.a. (approx. 18.6% p.a.). Actual figures depend on the lender&apos;s final Sanction Letter and KFS.
                </Clause>
                <Clause id="6.5">
                  Third-Party Links: Clicking external links on the Platform redirects you to third-party Bank or NBFC websites, which are governed by their own terms and privacy policies.
                </Clause>
              </Section>

              <Section title="7. Prohibited Conduct">
                <p>
                  You shall not misuse the Platform by submitting fictitious inquiries, scraping data, deploying automated scripts or bots, attempting unauthorized access to our systems, or misrepresenting your affiliation with Apni Zaroorat or any Lending Partner.
                </p>
              </Section>

              <Section title="8. Limitation of Liability and Force Majeure">
                <Clause id="8.1">
                  To the maximum extent permitted by Indian law, Apni Zaroorat, its firm partners, employees, and associates shall not be liable for any indirect, incidental, consequential, or financial loss arising from: (a) rejection, modification, or delay of any application by a Bank or NBFC; (b) credit score changes resulting from hard credit inquiries; (c) disputes between you and any lender regarding interest rates, EMI schedules, foreclosure charges, or recovery practices; or (d) unauthorized payments made contrary to Clause 5.
                </Clause>
                <Clause id="8.2">
                  Apni Zaroorat shall not be liable for any failure or delay resulting from events beyond its reasonable control, including banking portal downtime, credit bureau outages, telecom or internet disruptions, regulatory directives, or government orders.
                </Clause>
              </Section>

              <Section title="9. Intellectual Property and Indemnification">
                <Clause id="9.1">
                  All brand names (&quot;Apni Zaroorat&quot;), logos, text, calculators, software code, and visual elements on the Platform are the intellectual property of Apni Zaroorat, except third-party Bank or NBFC trademarks, which belong to their respective owners. Unauthorized reproduction or commercial use is prohibited.
                </Clause>
                <Clause id="9.2">
                  You agree to indemnify and hold harmless Apni Zaroorat, its firm partners, and associates against any claims, penalties, losses, or legal costs arising from your breach of these Terms, submission of forged or inaccurate records, or violation of applicable law.
                </Clause>
              </Section>

              <Section title="10. Modification, Severability, and Jurisdiction">
                <Clause id="10.1">
                  We may revise these Terms from time to time by publishing the updated version on this page. Continued use of the Platform after publication constitutes acceptance of the revised Terms.
                </Clause>
                <Clause id="10.2">
                  If any provision of these Terms is held unenforceable by a court of competent jurisdiction, the remaining provisions shall continue in full force.
                </Clause>
                <Clause id="10.3">
                  These Terms are governed by the laws of India. Any dispute arising out of or relating to the Platform shall be subject to the exclusive jurisdiction of the competent courts in Jaipur, Rajasthan.
                </Clause>
              </Section>

              <Section title="11. Grievance Redressal">
                <Clause id="11.1">
                  In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, platform-related complaints may be directed to our Grievance Officer:
                </Clause>
                <ul className="list-disc space-y-1 pl-5">
                  <li>General Support: <a href="mailto:support@apnizaroorat.com" className="font-semibold text-primary hover:underline">support@apnizaroorat.com</a></li>
                  <li>Grievance Officer: Atul Kumar</li>
                  <li>Email: <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">grievance@apnizaroorat.com</a></li>
                  <li>Phone: <a href="tel:9251283215" className="font-semibold text-primary hover:underline">9251283215</a></li>
                  <li>Working Hours: Monday to Friday, 10:00 AM to 6:00 PM IST (excluding public holidays)</li>
                  <li>Registered Address: Subhash Chowk, Tripoliya Bazar, Jaipur, Rajasthan 302002</li>
                </ul>
                <Clause id="11.2">
                  All grievances shall be acknowledged within 24 hours of receipt and resolved within 15 days from the date of receipt.
                </Clause>
                <Clause id="11.3">
                  Complaints relating to loan terms, EMI deductions, or lender recovery practices should be addressed to the respective Bank or NBFC&apos;s Grievance Officer, or escalated to the RBI Integrated Ombudsman (
                  <a href="https://cms.rbi.org.in" className="font-semibold text-primary hover:underline" rel="noopener noreferrer" target="_blank">
                    https://cms.rbi.org.in
                  </a>
                  ).
                </Clause>
                <p>
                  Channel Partners and Referral Connectors are governed separately by our{" "}
                  <Link href="/partner-terms/" className="font-semibold text-primary hover:underline">
                    Partner Terms
                  </Link>
                  .
                </p>
              </Section>
            </div>
          </div>
        </div>
      </section>
    </SeoSnippetSource>
  );
}
