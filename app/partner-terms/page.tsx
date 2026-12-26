import type { Metadata } from "next";
import type { ReactNode } from "react";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import { indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

const PATH = "/partner-terms";
const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy(PATH);

export const metadata: Metadata = indexedPageMetadata(PATH);

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: PATH,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Partner Terms", path: PATH },
  ],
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

export default function PartnerTermsPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="theme-gradient-bg px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold text-white sm:mb-4 sm:px-4 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Channel Partner Terms
            </span>
            <h1 className="mb-3 text-2xl font-bold text-white xs:text-3xl sm:mb-4 sm:text-4xl md:text-5xl">
              DSA &amp; Financial Partner Terms
            </h1>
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
              <Section title="1. Scope, Relationship, and Exclusions">
                <Clause id="1.1">
                  These Partner Terms govern all Channel Partners, Referral Connectors, Tax Consultants, Property Consultants, and Referral Associates (&quot;Partner&quot; or &quot;you&quot;) who refer loan and credit card leads to Apni Zaroorat (&quot;Firm&quot; or &quot;we&quot;).
                </Clause>
                <Clause id="1.2">
                  Your engagement with Apni Zaroorat is on a principal-to-principal, non-exclusive, independent referral basis. Nothing in these Terms creates an employer-employee relationship, partnership, franchise, joint venture, or agency authority. You have no authority to bind the Firm, execute contracts, or guarantee credit approvals on our behalf.
                </Clause>
                <Clause id="1.3">
                  No Sub-Contracting or Transfer: Your Partner registration is personal and non-transferable. You shall not assign, sub-contract, rent, or share your Partner ID, referral links, or portal credentials with any unauthorized third party or sub-agent. You remain solely responsible for the conduct of your staff or associates.
                </Clause>
                <Clause id="1.4">
                  Exclusion of Insurance Commissions: In compliance with Section 40 of the Insurance Act, 1938 and IRDAI regulations, no commission, brokerage, referral fee, or payout split is offered or payable to unlicensed Partners or Referral Connectors for any insurance product. These Partner Terms apply exclusively to eligible loan and credit card referrals.
                </Clause>
              </Section>

              <Section title="2. Code of Conduct and Prohibition on Fee Collection">
                <Clause id="2.1">
                  You shall not demand, collect, or accept any cash, UPI transfer, processing charge, login fee, file charge, or approval fee from any customer in the name of Apni Zaroorat or any Bank or NBFC.
                </Clause>
                <Clause id="2.2">
                  You shall not promise guaranteed loan approvals or misrepresent interest rates, charges, or lender policies to any customer. Any violation places sole civil and criminal liability on the Partner.
                </Clause>
              </Section>

              <Section title="3. Brand, Trademark, and Advertising Restrictions">
                <Clause id="3.1">
                  Without prior written authorization from Apni Zaroorat, you shall not use the name, logo, or trademarks of &quot;Apni Zaroorat&quot; or any Bank or NBFC to print or create ID cards, visiting cards, pamphlets, letterheads, office signboards, websites, social media pages, WhatsApp Business accounts, Google Business listings, or paid digital or offline advertisements.
                </Clause>
                <Clause id="3.2">
                  Impersonating an employee or authorized representative of Apni Zaroorat or any Bank or NBFC constitutes grounds for immediate blacklisting and legal action.
                </Clause>
              </Section>

              <Section title="4. Customer Consent, Document Authenticity, and Indemnity">
                <Clause id="4.1">
                  You warrant that every lead and document submitted through you has been obtained with the customer&apos;s prior consent and is genuine and unaltered. Submitting forged, edited, or fabricated bank statements, salary slips, tax returns, GST filings, or KYC documents is prohibited.
                </Clause>
                <Clause id="4.2">
                  If any Bank, NBFC, or Lending Aggregator&apos;s Risk or Fraud Control Unit (RCU/FCU) or shared fraud database (such as Hunter) flags a case sourced by you as fraudulent or tampered, Apni Zaroorat reserves the right to: (a) permanently terminate and blacklist your Partner ID; (b) freeze and forfeit all pending or unpaid payouts across your account; (c) recover any penalty, clawback, or legal cost incurred by the Firm; and (d) share your KYC and transaction records with affected lenders and law enforcement authorities.
                </Clause>
                <Clause id="4.3">
                  Indemnification: You agree to indemnify and hold harmless Apni Zaroorat and its firm partners against all claims, customer complaints, cyber crime inquiries, lender penalties, regulatory actions, and legal expenses arising from your misconduct, unauthorized fee collection, mis-selling, or submission of altered documents.
                </Clause>
              </Section>

              <Section title="5. Payout Eligibility and Calculation">
                <Clause id="5.1">
                  Referral commission is earned solely upon actual loan disbursement (or credit card issuance and activation per lender criteria), confirmation in the official Bank, NBFC, or Aggregator MIS report, and clearance of mandatory Post-Disbursement Documents (PDD). Loan sanction alone does not entitle a Partner to any payout.
                </Clause>
                <Clause id="5.2">
                  Commission rates vary by product (Home Loan, LAP, Business Loan, Personal Loan, Vehicle Loan, and Credit Card), lender, and monthly volume slab, and shall be confirmed via official email, WhatsApp, or CRM communication prior to or at login.
                </Clause>
                <Clause id="5.3">
                  Payouts are calculated on the net disbursed loan amount, excluding insurance add-ons, processing fees, or GST where excluded by the lender.
                </Clause>
              </Section>

              <Section title="6. Settlement Cycle, KYC Verification, and Holdback">
                <Clause id="6.1">
                  M+1 Settlement Cycle: Payouts follow the standard M+1 monthly cycle, where disbursals completed in a calendar month are reconciled after the lender or aggregator issues final MIS and releases funds in the following month. Upon receipt of corresponding funds in Apni Zaroorat&apos;s bank account, the Partner&apos;s share shall be transferred via NEFT, IMPS, or RTGS within 3 to 5 working days. No advance payouts are made prior to receipt of lender funds.
                </Clause>
                <Clause id="6.2">
                  KYC and Bank Account Name Match: Prior to releasing the first payout, the Partner must furnish valid PAN, bank account proof (cancelled cheque or passbook), address proof (Masked Aadhaar or business registration), GST certificate (if registered), and video verification where requested. The bank account holder&apos;s name must exactly match the Partner&apos;s verified PAN or registered GST entity name. Transfers to third-party, friend, or relative accounts shall not be permitted.
                </Clause>
                <Clause id="6.3">
                  Risk Holdback: For high-volume or unsecured loan portfolios, Apni Zaroorat may, with prior intimation, retain a temporary rolling buffer (up to 10% for 90 days) to cover potential early-default clawbacks.
                </Clause>
              </Section>

              <Section title="7. Tax Compliance (TDS and GST)">
                <Clause id="7.1">
                  All payouts shall be settled exclusively through banking channels. Cash payouts are not permitted.
                </Clause>
                <Clause id="7.2">
                  Tax Deducted at Source (TDS) shall be deducted and deposited against the Partner&apos;s PAN in accordance with prevailing Indian Income-tax laws (currently 2% where cumulative commission exceeds ₹20,000 in a financial year, or 20% where valid PAN is not furnished or is inoperative, subject to statutory amendments).
                </Clause>
                <Clause id="7.3">
                  Where the Partner is GST-registered, applicable GST shall be reimbursed only against a compliant GST tax invoice and subject to its reflection in Apni Zaroorat&apos;s GSTR-2B.
                </Clause>
              </Section>

              <Section title="8. Clawback and Early Default Recovery">
                <Clause id="8.1">
                  If a referred borrower defaults within the lender&apos;s early default window (including First, Second, or Third Payment Default, typically within the first 3 to 6 EMIs), or if a referred Credit Card is cancelled, blocked, or flagged as fraudulent within the lender&apos;s clawback window, or if the lender or aggregator imposes a payout reversal for any reason attributable to the case, Apni Zaroorat may deduct the proportionate Partner commission from pending or future payouts.
                </Clause>
                <Clause id="8.2">
                  Where pending payouts are insufficient to cover the clawback, the Partner shall refund the balance via bank transfer within 7 working days of receiving a written debit note from Apni Zaroorat.
                </Clause>
              </Section>

              <Section title="9. Dedupe, Attribution, and Duplicate Submissions">
                <Clause id="9.1">
                  Apni Zaroorat shall not be liable for commission where a lead is declined or unattributed due to Bank Dedupe (existing login through another channel), UTM or cookie tracking loss on digital links, or applicant drop-off. The final MIS issued by the respective Bank, NBFC, or Aggregator shall be conclusive and binding.
                </Clause>
                <Clause id="9.2">
                  Prohibition on Duplicate Submissions: The Partner shall not concurrently submit an active customer&apos;s loan application to multiple DSAs or lenders without prior disclosure to Apni Zaroorat, as duplicate logins trigger dedupe conflicts and credit inquiry rejections.
                </Clause>
              </Section>

              <Section title="10. Confidentiality, Non-Bypass, and Force Majeure">
                <Clause id="10.1">
                  Partners shall not retain, sell, or share customer KYC or financial documents with unauthorized third parties. Where Aadhaar is needed for offline facilitation, only Masked Aadhaar shall be collected.
                </Clause>
                <Clause id="10.2">
                  Non-Bypass: Bank and NBFC Relationship Manager contacts, internal credit policies, payout grids, negative area lists, and CRM processes shared by Apni Zaroorat constitute confidential business information. The Partner shall not disclose these materials to third parties or bypass Apni Zaroorat by directly approaching Bank RMs or diverting active cases introduced through the Firm.
                </Clause>
                <Clause id="10.3">
                  Payout slabs, credit policies, MIS timelines, and settlement cycles are governed by Banks, NBFCs, and Aggregators. Apni Zaroorat shall not be liable for interest or damages resulting from lender-side delays or policy revisions.
                </Clause>
              </Section>

              <Section title="11. Termination, Survival, Modification, and Dispute Resolution">
                <Clause id="11.1">
                  Standard Termination: Either party may terminate this arrangement by giving 7 days&apos; prior written notice via email. In the event of termination without breach, undisputed pending payouts shall be settled in the standard M+1 cycle, net of applicable TDS and clawbacks.
                </Clause>
                <Clause id="11.2">
                  Termination for Cause: Apni Zaroorat may suspend or terminate Partner access immediately, without prior notice, in the event of: (a) an RCU, FCU, or Hunter alert on any sourced case; (b) collection or solicitation of cash or fees from any customer; (c) unauthorized use of Apni Zaroorat&apos;s or any lender&apos;s brand, logo, ID cards, or ads; (d) sub-contracting of Partner ID or breach of confidentiality or non-bypass rules; or (e) a deactivation directive from any Bank, NBFC, Aggregator, or regulatory authority. Pending payouts may be frozen during investigation and forfeited if misconduct or fraud is established.
                </Clause>
                <Clause id="11.3">
                  Survival: Clauses relating to RCU/Hunter liability, Indemnification, Clawback Recovery, Confidentiality, Non-Bypass, and Jurisdiction shall survive termination of this arrangement.
                </Clause>
                <Clause id="11.4">
                  Dispute Resolution and Jurisdiction: Any billing, MIS, or clawback dispute must be submitted in writing to{" "}
                  <a href="mailto:grievance@apnizaroorat.com" className="font-semibold text-primary hover:underline">
                    grievance@apnizaroorat.com
                  </a>{" "}
                  within 15 working days of the relevant statement. Unresolved disputes shall be subject to the exclusive jurisdiction of competent courts in Jaipur, Rajasthan.
                </Clause>
                <Clause id="11.5">
                  Modification and Severability: Apni Zaroorat may revise these Partner Terms from time to time by publishing the updated version on this page, with prior notification via email or portal notice for material commercial changes. Continued submission of leads after publication constitutes acceptance of the revised Terms. If any provision of these Partner Terms is held unenforceable by a court of competent jurisdiction, the remaining provisions shall continue in full force.
                </Clause>
              </Section>
            </div>
          </div>
        </div>
      </section>
    </SeoSnippetSource>
  );
}
