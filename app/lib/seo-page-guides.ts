export type PageGuideCopy = {
  heading: string;
  paragraphs: string[];
  links?: { href: string; label: string }[];
};

export const PAGE_GUIDES: Record<string, PageGuideCopy> = {
  "/": {
    heading: "How to apply on Apni Zaroorat",
    paragraphs: [
      "Apni Zaroorat is a Jaipur-based finance platform. You can check eligibility and apply online for personal, home, vehicle and business loans, loan against car, balance transfer, credit cards, and life, health or motor insurance.",
      "The form is free. A partner bank, NBFC or insurer decides the final offer after verifying your profile. Use the EMI calculator and eligibility check before you apply so you know a realistic monthly outgo.",
    ],
    links: [
      { href: "/products/personal-loan/", label: "Personal loan" },
      { href: "/check-eligibility/", label: "Check eligibility" },
      { href: "/emi-calculator/", label: "EMI calculator" },
      { href: "/lending-network/", label: "Lending network" },
    ],
  },
  "/products": {
    heading: "Choose a product, then apply online",
    paragraphs: [
      "This hub lists the loans, credit cards and insurance products you can start on Apni Zaroorat. Open a product page to see the amount band, documents and eligibility form.",
      "Rates, tenure and approval stay with the partner lender or insurer. Apni Zaroorat helps you submit a complete request and track the next step.",
    ],
    links: [
      { href: "/products/loans/", label: "Compare loans" },
      { href: "/products/credit-card/", label: "Credit cards" },
      { href: "/products/insurance/", label: "Insurance" },
    ],
  },
  "/products/loans": {
    heading: "Compare loan types before you apply",
    paragraphs: [
      "Personal loans on this platform run from ₹1 lakh to ₹50 lakh. Home, vehicle, business and balance-transfer requests start from ₹1 lakh, with higher caps depending on the product.",
      "Pick the loan that matches the purpose. A personal loan is usually unsecured. A home loan or loan against car is secured. The partner lender confirms eligibility after KYC and income checks.",
    ],
    links: [
      { href: "/products/personal-loan/", label: "Personal loan" },
      { href: "/products/home-loan/", label: "Home loan" },
      { href: "/products/business-loan/", label: "Business loan" },
      { href: "/check-eligibility/", label: "Check eligibility" },
    ],
  },
  "/products/personal-loan": {
    heading: "Personal loan application notes",
    paragraphs: [
      "You can apply for a personal loan from ₹1 lakh to ₹50 lakh. Typical uses include medical costs, education, travel, wedding expenses or home renovation.",
      "Keep PAN, Aadhaar, income proof and recent bank statements ready. Checking eligibility on this page is indicative. The partner lender decides amount, rate and tenure after verification.",
    ],
    links: [
      { href: "/check-eligibility/", label: "Check eligibility" },
      { href: "/emi-calculator/", label: "Calculate EMI" },
      { href: "/products/credit-card/", label: "Credit cards" },
    ],
  },
  "/products/home-loan": {
    heading: "Home loan and construction loan notes",
    paragraphs: [
      "Home loan requests on Apni Zaroorat start from ₹1 lakh and can go up to ₹1 crore, including purchase and construction cases that partner banks accept.",
      "Share property and income details accurately. If you already have a home loan, compare a balance transfer before you apply for a fresh loan.",
    ],
    links: [
      { href: "/products/balance-transfer-topup/", label: "Balance transfer" },
      { href: "/emi-calculator/", label: "Home loan EMI" },
      { href: "/lending-network/", label: "Partner lenders" },
    ],
  },
  "/products/balance-transfer-topup": {
    heading: "When a balance transfer can help",
    paragraphs: [
      "A balance transfer moves an existing home loan or LAP to another partner lender. A top-up adds extra funds if the new lender allows it.",
      "Compare the remaining tenure, charges and EMI, not just the advertised rate. The new lender decides the offer after checking repayment history and property papers.",
    ],
    links: [
      { href: "/products/home-loan/", label: "Home loan" },
      { href: "/emi-calculator/", label: "Compare EMI" },
    ],
  },
  "/products/vehicle-loan": {
    heading: "Vehicle loan options on this page",
    paragraphs: [
      "Use this page for a new or used car, taxi, tractor, commercial vehicle or equipment loan. Applications start from ₹1 lakh. The partner lender sets the final amount after valuation and income checks.",
      "Keep RC, insurance and KYC ready for used vehicles. You can also review loan against car if you already own the vehicle and need funds without selling it.",
    ],
    links: [
      { href: "/products/loan-against-car/", label: "Loan against car" },
      { href: "/products/insurance/", label: "Motor insurance" },
      { href: "/emi-calculator/", label: "Car loan EMI" },
    ],
  },
  "/products/loan-against-car": {
    heading: "Loan against your existing car",
    paragraphs: [
      "A loan against car lets you keep driving while you pledge the vehicle. Eligibility depends on car age, valuation, existing hypothecation and your repayment profile.",
      "The figure shown in marketing is not a guaranteed sanction. The partner lender confirms the offer after inspecting the car and your documents.",
    ],
    links: [
      { href: "/products/vehicle-loan/", label: "Vehicle loan" },
      { href: "/check-eligibility/", label: "Check eligibility" },
    ],
  },
  "/products/business-loan": {
    heading: "Business loan for MSME and working capital",
    paragraphs: [
      "Business loan requests start from ₹1 lakh and can go up to ₹1 crore for working capital, machinery or expansion, subject to partner policy.",
      "Keep GST, ITR, bank statements and business KYC ready. Secured and unsecured options depend on turnover, vintage and the lender’s current programme.",
    ],
    links: [
      { href: "/products/loans/", label: "All loans" },
      { href: "/become-partner/", label: "DSA partner" },
    ],
  },
  "/products/insurance": {
    heading: "Life, health and motor insurance",
    paragraphs: [
      "Compare term life, health, car and commercial vehicle covers, then apply with a partner insurer. Premium and acceptance depend on age, health, vehicle and the insurer’s rules.",
      "Read the policy wording, waiting periods and exclusions before you pay. Apni Zaroorat helps you start the request; the insurer issues the policy.",
    ],
    links: [
      { href: "/products/vehicle-loan/", label: "Vehicle loan" },
      { href: "/contact/", label: "Insurance support" },
    ],
  },
  "/products/credit-card": {
    heading: "FD and lifetime-free credit cards",
    paragraphs: [
      "You can apply for an FD-backed credit card or a lifetime-free card from partner banks. Eligibility depends on KYC, income or FD amount, and the bank’s current offer.",
      "Read fees, interest and reward rules on the bank page before you accept the card. Approval is never guaranteed by submitting the form.",
    ],
    links: [
      { href: "/products/personal-loan/", label: "Personal loan" },
      { href: "/check-eligibility/", label: "Check eligibility" },
    ],
  },
  "/check-eligibility": {
    heading: "What this eligibility check does",
    paragraphs: [
      "Enter income, age and existing EMIs to see an indicative score and matching loan paths. The check is free and does not by itself create a hard CIBIL enquiry.",
      "A high score is not an approval. If you continue, the partner lender may run its own verification before any offer.",
    ],
    links: [
      { href: "/emi-calculator/", label: "EMI calculator" },
      { href: "/products/personal-loan/", label: "Apply personal loan" },
    ],
  },
  "/emi-calculator": {
    heading: "How to read the EMI result",
    paragraphs: [
      "Enter loan amount, interest rate and tenure to see monthly EMI, total interest and total repayment. Use it to compare a shorter tenure with a lower EMI.",
      "The calculator is an illustration. The partner lender’s sanctioned rate, fees and tenure can differ from the numbers you type here.",
    ],
    links: [
      { href: "/check-eligibility/", label: "Check eligibility" },
      { href: "/products/loans/", label: "Apply for a loan" },
    ],
  },
  "/tax-saving-calculator": {
    heading: "Use the tax estimate with care",
    paragraphs: [
      "This calculator compares old and new regime tax for the financial year selected on the form. It is a planning aid, not a filed return or tax advice.",
      "Confirm deductions such as 80C, 80D and home-loan interest with a tax professional before you act. Home loan interest can also be modelled with the EMI calculator.",
    ],
    links: [
      { href: "/emi-calculator/", label: "EMI calculator" },
      { href: "/products/home-loan/", label: "Home loan" },
    ],
  },
  "/lending-network": {
    heading: "How the lending network works",
    paragraphs: [
      "Apni Zaroorat is a DSA and loan facilitation firm. The banks, NBFCs and housing finance companies listed here are partners or lenders reachable through authorised distribution networks.",
      "A name on this page does not mean every applicant will get that lender. Product, pincode and eligibility decide which partner can review the file.",
    ],
    links: [
      { href: "/products/", label: "See products" },
      { href: "/about/", label: "About us" },
    ],
  },
  "/about": {
    heading: "What Apni Zaroorat does",
    paragraphs: [
      "Apni Zaroorat helps individuals and MSMEs in India compare and apply online for loans, credit cards and insurance through partner institutions.",
      "We are not a bank or NBFC. Support hours follow the contact page. Final approval, pricing and disbursal stay with the partner lender or insurer.",
    ],
    links: [
      { href: "/lending-network/", label: "Lending network" },
      { href: "/contact/", label: "Contact" },
      { href: "/privacy-policy/", label: "Privacy policy" },
    ],
  },
  "/contact": {
    heading: "When to contact the team",
    paragraphs: [
      "Write or call for application status, document questions, credit card or insurance follow-up, and DSA partnership queries.",
      "Do not share OTPs or pay any advance fee to apply. Apni Zaroorat does not charge customers to submit a loan, card or insurance request.",
    ],
    links: [
      { href: "/become-partner/", label: "Become a partner" },
      { href: "/privacy-policy/", label: "Privacy policy" },
    ],
  },
  "/become-partner": {
    heading: "DSA partner programme notes",
    paragraphs: [
      "Partners can refer loans, credit cards and insurance, then track leads from the partner dashboard. Payouts follow the partner terms after the lender or insurer confirms the case.",
      "Share only genuine customer requests. Incomplete or duplicate files can be rejected by the partner institution.",
    ],
    links: [
      { href: "/partner-terms/", label: "Partner terms" },
      { href: "/contact/", label: "Partnership inquiry" },
    ],
  },
};
