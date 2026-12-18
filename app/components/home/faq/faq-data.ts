export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

/** Homepage — platform overview (exactly 5). */
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-apni-zaroorat",
    question: "What is Apni Zaroorat?",
    answer:
      "Apni Zaroorat (apnizaroorat.com) is a Jaipur-based A to Z finance platform in India. You can apply online for loans, credit cards and insurance, and use free tools like eligibility check and EMI calculator.",
  },
  {
    id: "what-products",
    question: "Which products can I apply for online?",
    answer:
      "You can apply for personal, home, vehicle and business loans, loan against car, balance transfer & top-up, FD or lifetime-free credit cards, and life, health or motor insurance through partner banks, NBFCs and insurers.",
  },
  {
    id: "who-can-apply",
    question: "Who can apply on Apni Zaroorat?",
    answer:
      "Salaried and self-employed individuals who meet partner eligibility criteria can apply. Requirements vary by product, income, age and credit profile. The partner lender or insurer decides the final offer.",
  },
  {
    id: "soft-check",
    question: "Does checking eligibility affect my credit score?",
    answer:
      "Our online eligibility check is indicative and does not by itself create a hard CIBIL enquiry. A hard check may happen later if you formally apply with a partner lender.",
  },
  {
    id: "why-choose-apni-zaroorat",
    question: "Why should I choose Apni Zaroorat?",
    answer:
      "One digital journey for loans, cards and insurance, partner lender network, guided support after you submit, plus free EMI and eligibility tools — without inventing rates or guaranteed approvals.",
  },
];

/** Hub `/products` (exactly 5). */
export const PRODUCTS_HUB_FAQ_ITEMS: FaqItem[] = [
  {
    id: "hub-which-product",
    question: "How do I choose the right product on this page?",
    answer:
      "Pick a loan if you need funds, a credit card for spending with rewards or FD security, or insurance for life, health or motor cover. Each card opens a short digital application.",
  },
  {
    id: "hub-how-apply",
    question: "How do I apply online on Apni Zaroorat?",
    answer:
      "Select a product, complete the form with basic details, and submit. You can track status from your customer dashboard after login.",
  },
  {
    id: "hub-tools",
    question: "Can I check EMI or eligibility before applying?",
    answer:
      "Yes. Use the free EMI calculator and indicative eligibility check linked from this hub. Those tools do not by themselves create a hard credit enquiry.",
  },
  {
    id: "hub-partners",
    question: "Who decides my loan or insurance offer?",
    answer:
      "Partner banks, NBFCs or insurers decide approval, rate, tenure and cover. Apni Zaroorat helps you apply and compare options — we are not the lender of record.",
  },
  {
    id: "hub-why-az",
    question: "Why apply through Apni Zaroorat?",
    answer:
      "Compare loans, credit cards and insurance in one place, apply online in a few steps, and get guided support from a Jaipur-based finance platform.",
  },
];

/** `/products/loans` hub — compare loans (exactly 5). */
export const LOANS_HUB_FAQ_ITEMS: FaqItem[] = [
  {
    id: "loans-hub-which",
    question: "Which loan should I choose?",
    answer:
      "Choose personal loan for unsecured personal needs, home loan for buying or building a house, vehicle loan for a car or commercial vehicle, and business loan for working capital or expansion. Use the tabs on this page to switch products.",
  },
  {
    id: "loans-hub-amount",
    question: "What loan amounts can I apply for?",
    answer:
      "Personal loan applications are from ₹1 lakh to ₹50 lakh. Home, business, vehicle and balance-transfer applications are generally from ₹1 lakh to ₹1 crore. The partner lender sets the final sanctioned amount.",
  },
  {
    id: "loans-hub-eligibility",
    question: "Can I check loan eligibility before applying?",
    answer:
      "Yes. Use the free eligibility check to get an indicative match based on income and EMIs. It does not by itself pull a hard CIBIL enquiry.",
  },
  {
    id: "loans-hub-emi",
    question: "How do I estimate my monthly EMI?",
    answer:
      "Use the free EMI calculator with amount, rate and tenure. The result is for illustration only — your lender’s sanction letter has the final EMI.",
  },
  {
    id: "loans-hub-partners",
    question: "Are these loans from banks and NBFCs?",
    answer:
      "Yes. Applications go to partner banks and NBFCs in India. Apni Zaroorat facilitates the application; the partner decides the offer after verification.",
  },
];

export const PERSONAL_LOAN_FAQ_ITEMS: FaqItem[] = [
  {
    id: "pl-what",
    question: "What is a personal loan?",
    answer:
      "A personal loan is usually an unsecured loan for medical needs, weddings, travel, education or home renovation. You apply online; the partner lender decides the offer after eligibility.",
  },
  {
    id: "pl-amount",
    question: "What personal loan amount can I apply for?",
    answer:
      "On Apni Zaroorat you can apply from ₹1 lakh to ₹50 lakh. The partner lender decides the final sanctioned amount and tenure after checking your profile.",
  },
  {
    id: "pl-eligibility",
    question: "Who is eligible for a personal loan?",
    answer:
      "Salaried and self-employed applicants with stable income, manageable EMIs and an acceptable credit profile may qualify. Exact criteria depend on the partner lender.",
  },
  {
    id: "pl-documents",
    question: "What documents are usually needed?",
    answer:
      "Typically KYC (Aadhaar/PAN), income proof (salary slips or ITR), and bank statements. The form on this page lists what to upload for your case.",
  },
  {
    id: "pl-who-decides",
    question: "Who decides the personal loan offer?",
    answer:
      "The partner bank or NBFC decides rate, tenure and amount after verification. Apni Zaroorat helps you apply online within the amount range shown on the form.",
  },
];

export const HOME_LOAN_FAQ_ITEMS: FaqItem[] = [
  {
    id: "hl-what",
    question: "What is a home loan?",
    answer:
      "A home loan helps you buy, build or renovate a house. The property and your income support the loan. Partner banks and NBFCs set the rate and tenure after eligibility.",
  },
  {
    id: "hl-amount",
    question: "What home loan amount can I apply for?",
    answer:
      "Home loan applications on Apni Zaroorat are generally from ₹1 lakh to ₹1 crore. The final sanction depends on property value, income and the partner lender’s policy.",
  },
  {
    id: "hl-construction",
    question: "Can I apply for a construction loan?",
    answer:
      "Yes. You can apply for a new home loan or construction loan online. Share property and income details so partners can assess eligibility and EMI options.",
  },
  {
    id: "hl-bt",
    question: "Can I transfer my existing home loan?",
    answer:
      "Yes. Use the Balance Transfer & Top-Up page to check home loan or LAP balance transfer with optional top-up — without a hard CIBIL enquiry on that inquiry form.",
  },
  {
    id: "hl-emi",
    question: "How do I compare home loan EMI options?",
    answer:
      "Use the free EMI calculator for an illustrative monthly payment, then apply on this page so partner banks can share offers based on your profile.",
  },
];

export const VEHICLE_LOAN_FAQ_ITEMS: FaqItem[] = [
  {
    id: "vl-what",
    question: "What is a vehicle loan?",
    answer:
      "A vehicle loan finances a new or used car, taxi, tractor, commercial vehicle or equipment. You repay in monthly instalments. Apni Zaroorat shares your application with partner lenders.",
  },
  {
    id: "vl-amount",
    question: "What vehicle loan amount can I apply for?",
    answer:
      "Vehicle loan applications are generally from ₹1 lakh up to ₹1 crore on the platform. The partner lender confirms the final amount after vehicle and income checks.",
  },
  {
    id: "vl-types",
    question: "Which vehicles can I finance?",
    answer:
      "You can apply for new car, used car, taxi, tractor and commercial vehicle loans. Choose the category on the form that matches your need.",
  },
  {
    id: "vl-eligibility",
    question: "How do I check vehicle loan eligibility?",
    answer:
      "Fill the short form on this page or use the free eligibility tool. Indicative checks on Apni Zaroorat do not by themselves create a hard CIBIL enquiry.",
  },
  {
    id: "vl-insurance",
    question: "Do I also need vehicle insurance?",
    answer:
      "Motor insurance is separate from the loan. You can explore life, health and motor plans on the Insurance page after or alongside your vehicle loan application.",
  },
];

export const LOAN_AGAINST_CAR_FAQ_ITEMS: FaqItem[] = [
  {
    id: "lac-what",
    question: "What is a loan against car?",
    answer:
      "A loan against car lets you raise funds on a car you already own without selling it. You keep driving while partner lenders review your application.",
  },
  {
    id: "lac-keep",
    question: "Can I keep driving my car?",
    answer:
      "Yes. This is not a sale of the car. You continue using it while the loan is active, subject to the partner lender’s terms.",
  },
  {
    id: "lac-how-much",
    question: "How much can I borrow against my car?",
    answer:
      "Depending on valuation and lender criteria, offers may go up to about 150% of the car’s value. The exact amount is confirmed after eligibility checks. Platform applications start from ₹1 lakh.",
  },
  {
    id: "lac-eligibility",
    question: "How do I check loan against car eligibility?",
    answer:
      "Fill the short form on this page with basic details. Checking eligibility here is indicative and does not by itself create a hard CIBIL enquiry.",
  },
  {
    id: "lac-docs",
    question: "What documents are usually required?",
    answer:
      "Typically KYC, PAN, income proof and vehicle papers (RC). A team member confirms the exact list after you submit the form.",
  },
];

export const BUSINESS_LOAN_FAQ_ITEMS: FaqItem[] = [
  {
    id: "bl-what",
    question: "What is a business loan?",
    answer:
      "A business loan provides funds for working capital, machinery, stock or expansion. Both secured and unsecured options may be available from partner banks and NBFCs.",
  },
  {
    id: "bl-amount",
    question: "What business loan amount can I apply for?",
    answer:
      "Business loan applications on Apni Zaroorat are generally from ₹1 lakh to ₹1 crore. The partner lender decides the final sanction after business and income checks.",
  },
  {
    id: "bl-msme",
    question: "Can MSMEs and startups apply?",
    answer:
      "Yes. MSMEs and startups that meet partner criteria can apply online. Share business vintage, turnover and KYC as asked on the form.",
  },
  {
    id: "bl-secured",
    question: "Is the business loan secured or unsecured?",
    answer:
      "Both secured and unsecured options may be offered depending on the partner and your profile. Compare MSME loan options after you submit your application.",
  },
  {
    id: "bl-who-decides",
    question: "Who decides my business loan offer?",
    answer:
      "The partner bank or NBFC decides approval, rate and tenure. Apni Zaroorat facilitates the digital application — we are not the lender of record.",
  },
];

export const BALANCE_TRANSFER_FAQ_ITEMS: FaqItem[] = [
  {
    id: "bt-cibil",
    question: "Does checking eligibility here affect my CIBIL score?",
    answer:
      "No. Submitting this inquiry does not trigger a hard CIBIL enquiry. A hard credit check happens only when you choose a lender and formally apply.",
  },
  {
    id: "bt-minimum-amount",
    question: "What is the minimum loan amount for balance transfer?",
    answer:
      "Balance transfer is often most useful for larger outstanding balances (commonly ₹15 lakh and above) with a track record of timely EMIs. Platform applications start from ₹1 lakh — the partner confirms feasibility.",
  },
  {
    id: "bt-topup",
    question: "Can I get a top-up with balance transfer?",
    answer:
      "Yes. Subject to property valuation (LTV) and income eligibility, partners may offer a top-up along with home loan or LAP balance transfer.",
  },
  {
    id: "bt-fee",
    question: "Does Apni Zaroorat charge customers a fee?",
    answer:
      "Apni Zaroorat does not charge an upfront fee from customers for this inquiry. Any processing fee or statutory charge is paid to the bank or NBFC as per their offer.",
  },
  {
    id: "bt-timeline",
    question: "How long does a home loan or LAP balance transfer take?",
    answer:
      "Typically about 10 to 18 working days depending on documents, property legal/technical checks, and LOD from your current bank.",
  },
];

export const INSURANCE_FAQ_ITEMS: FaqItem[] = [
  {
    id: "ins-what",
    question: "What insurance plans can I explore?",
    answer:
      "You can explore term life, health, car and commercial vehicle insurance plans online in India and check coverage benefits with partner insurers.",
  },
  {
    id: "ins-why",
    question: "Why buy insurance?",
    answer:
      "Insurance helps manage sudden costs — hospital bills, family support, or vehicle repair after accidents — by transferring risk to an insurer for a premium.",
  },
  {
    id: "ins-choose",
    question: "How do I choose the right plan?",
    answer:
      "It depends on age, income, family size and coverage needs. Share basic details on this page so partners can help you compare suitable options for your budget.",
  },
  {
    id: "ins-apply",
    question: "How do I apply for insurance on Apni Zaroorat?",
    answer:
      "Select the insurance type, fill basic details, verify and submit. Our team and insurance partners guide you through the next steps until the policy is issued.",
  },
  {
    id: "ins-quote",
    question: "Can I get a quick insurance quote?",
    answer:
      "Yes. Start on this page with your details to get guided quotes from partner insurers. Final premium and cover depend on underwriting.",
  },
];

export const CREDIT_CARD_FAQ_ITEMS: FaqItem[] = [
  {
    id: "cc-types",
    question: "Which credit cards can I apply for?",
    answer:
      "You can apply online for FD-backed or lifetime-free credit cards from partner banks in India and compare rewards and offers.",
  },
  {
    id: "cc-fd",
    question: "What are the benefits of an FD credit card?",
    answer:
      "An FD credit card can help build credit with less eligibility stress. On-time use may support your CIBIL score, and the bank may pay interest on the fixed deposit that backs the card.",
  },
  {
    id: "cc-benefits",
    question: "What benefits do credit cards offer?",
    answer:
      "Common benefits include cashback, shopping and dining offers, travel perks and fuel surcharge waivers where the card network is accepted.",
  },
  {
    id: "cc-cibil",
    question: "Can a credit card help improve my CIBIL score?",
    answer:
      "Yes. Paying bills on time and keeping utilisation low can help improve your CIBIL score over time when used responsibly.",
  },
  {
    id: "cc-eligibility",
    question: "How do I check credit card eligibility?",
    answer:
      "Apply on this page with basic details. Partner banks assess eligibility; final approval and limit depend on their policy and your profile.",
  },
];

export const ELIGIBILITY_FAQ_ITEMS: FaqItem[] = [
  {
    id: "eligibility-credit-score",
    question: "Does checking eligibility affect my credit score?",
    answer:
      "No. Our online eligibility check is indicative only. It does not by itself pull a hard credit enquiry from your bureau report.",
  },
  {
    id: "eligibility-what-needed",
    question: "What details do I need for a quick loan eligibility check?",
    answer:
      "You typically need monthly income and existing EMI amount. In under a minute you get an indicative match based on income comfort and EMI burden.",
  },
  {
    id: "eligibility-who-qualifies",
    question: "Who is generally eligible for a loan?",
    answer:
      "Salaried and self-employed individuals who meet partner criteria may qualify. Factors include stable income, EMIs, age and credit profile. Final approval always depends on the lender.",
  },
  {
    id: "eligibility-next",
    question: "What should I do after the eligibility check?",
    answer:
      "If the result looks positive, apply for the matching product — personal, home, vehicle or business loan — and complete the online form for partner review.",
  },
  {
    id: "eligibility-free",
    question: "Is the eligibility check free?",
    answer:
      "Yes. The quick loan eligibility check on Apni Zaroorat is free to use. It does not guarantee sanction or a specific loan amount.",
  },
];

export const EMI_FAQ_ITEMS: FaqItem[] = [
  {
    id: "emi-how-calculated",
    question: "How is loan EMI calculated?",
    answer:
      "EMI is usually calculated on a reducing-balance basis using principal, annual interest rate and tenure. Interest is charged on the remaining principal as you repay.",
  },
  {
    id: "emi-what-affects",
    question: "What factors change my monthly EMI?",
    answer:
      "Higher amount or rate increases EMI. Longer tenure lowers monthly EMI but often raises total interest. Compare combinations before you apply.",
  },
  {
    id: "emi-indicative-only",
    question: "Is this EMI calculator the final amount I will pay?",
    answer:
      "No. Results are illustrative only. Personal loan applications are ₹1 lakh–₹50 lakh; other loans may go up to ₹1 crore. Lenders set the final rate, fees and EMI.",
  },
  {
    id: "emi-products",
    question: "Can I use this for home, personal and car loans?",
    answer:
      "Yes. Enter amount, rate and tenure for home, personal or car loan scenarios. Then apply on the matching product page for partner offers.",
  },
  {
    id: "emi-free",
    question: "Is the EMI calculator free?",
    answer:
      "Yes. The quick EMI calculator online is free. It does not create a loan offer or a hard credit enquiry by itself.",
  },
];

export const TAX_FAQ_ITEMS: FaqItem[] = [
  {
    id: "tax-what-is",
    question: "What does this income tax calculator do?",
    answer:
      "It helps you estimate income tax for FY 2026-27 and compare old vs new regime slabs, deductions and possible tax savings online.",
  },
  {
    id: "tax-new-12l",
    question: "Is income up to ₹12 lakh tax-free in the new regime?",
    answer:
      "Under recent new-regime rules, Section 87A rebate can make tax nil for many taxpayers up to specified income limits. Always confirm current slabs and your own case before filing.",
  },
  {
    id: "tax-80c",
    question: "What comes under Section 80C?",
    answer:
      "Common options include EPF, PPF, ELSS, life insurance premium, home-loan principal and some tax-saving deposits — usually up to ₹1.5 lakh a year under the old regime.",
  },
  {
    id: "tax-which-regime",
    question: "Should I choose old or new regime?",
    answer:
      "If deductions (80C, 80D, NPS, home loan interest) are high, old regime can win. If deductions are low, new regime often wins. Use this calculator, then confirm with a CA.",
  },
  {
    id: "tax-estimate",
    question: "Is this tax calculator result final?",
    answer:
      "No. Results are estimates only — not a guaranteed tax liability. Special incomes and edge cases may not be fully covered. Verify with a qualified CA before filing.",
  },
];

export const DSA_FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-dsa",
    question: "What is a DSA partner?",
    answer:
      "DSA means Direct Selling Agent. On Apni Zaroorat, a DSA partner refers customers for loans, credit cards and insurance and can earn payouts when applications complete successfully as per partner terms.",
  },
  {
    id: "what-does-dsa-do",
    question: "What does a DSA do?",
    answer:
      "A DSA shares products, helps customers apply with the right details, and tracks leads. Partner lenders and insurers handle approval. You earn as per the partner program when a referred case completes.",
  },
  {
    id: "dsa-commission",
    question: "How do payouts work for DSA partners?",
    answer:
      "Payouts depend on product type and partner terms. Rates and timelines are shared after you join. Always read the partner terms before referring leads.",
  },
  {
    id: "dsa-qualifications",
    question: "Do I need special qualifications to become a DSA?",
    answer:
      "No special finance degree is required. Register with basic details online, agree to the terms, and start referring. There is no joining fee from Apni Zaroorat for standard partner signup.",
  },
  {
    id: "dsa-part-time",
    question: "Can I work as a DSA part-time?",
    answer:
      "Yes. You can refer leads part-time from anywhere using your phone, alongside a job or another business, subject to partner terms.",
  },
];

/** `/about` (exactly 5). */
export const ABOUT_FAQ_ITEMS: FaqItem[] = [
  {
    id: "about-what",
    question: "What is Apni Zaroorat?",
    answer:
      "Apni Zaroorat is a finance platform in India that helps individuals and MSMEs compare and apply online for loans, credit cards and insurance through partner banks, NBFCs and insurers.",
  },
  {
    id: "about-where",
    question: "Where is Apni Zaroorat based?",
    answer:
      "We are based in Jaipur, Rajasthan, and serve customers across India through our online application journey and partner network.",
  },
  {
    id: "about-lender",
    question: "Is Apni Zaroorat a bank or NBFC?",
    answer:
      "No. Apni Zaroorat is a facilitation / marketplace platform. Partner lenders and insurers decide approval, rates and policy terms. We are not the lender of record.",
  },
  {
    id: "about-products",
    question: "What can I do on Apni Zaroorat?",
    answer:
      "Apply for personal, home, vehicle and business loans, credit cards and insurance, and use free tools like EMI calculator and eligibility check.",
  },
  {
    id: "about-contact",
    question: "How can I reach the Apni Zaroorat team?",
    answer:
      "Use the Contact page for loan, card or insurance support, or Become a Partner if you want to join as a DSA. Phone and email are listed on the contact page.",
  },
];

/** `/contact` (exactly 5). */
export const CONTACT_FAQ_ITEMS: FaqItem[] = [
  {
    id: "contact-help",
    question: "What can I contact Apni Zaroorat for?",
    answer:
      "Reach us for loan application support, credit card or insurance queries, and DSA partnership inquiries. Share your details on the contact form or call/email us.",
  },
  {
    id: "contact-response",
    question: "How quickly will the team respond?",
    answer:
      "We aim to respond during business hours as soon as possible. For active applications, also check your customer dashboard for status updates.",
  },
  {
    id: "contact-loan-status",
    question: "How do I check my loan application status?",
    answer:
      "Log in to the customer dashboard with your registered mobile number. For extra help, contact support with your application reference.",
  },
  {
    id: "contact-dsa",
    question: "I want to become a DSA partner — whom do I contact?",
    answer:
      "Use the Become a Partner page to apply online, or message us via this contact form mentioning DSA partnership. Partner terms apply after onboarding.",
  },
  {
    id: "contact-office",
    question: "Do you have an office address?",
    answer:
      "Yes. Our Jaipur office address and map are on this page. Prefer the form or phone/email for faster support on applications.",
  },
];
