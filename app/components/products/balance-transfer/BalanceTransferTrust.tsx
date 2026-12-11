const CHARGES = [
  {
    title: "Zero Foreclosure Penalty (Floating Home Loan)",
    body: "Under RBI guidelines, Banks and HFCs charge 0% prepayment/foreclosure penalty on individual floating-rate Home Loans.",
  },
  {
    title: "Standard Lender Transfer Costs",
    body: "The new lender may charge a one-time processing fee and statutory MODT/stamp duty (typically ~0.2%–0.5% depending on state rules), payable directly to the bank — never in cash to any agent.",
  },
  {
    title: "Net Savings First",
    body: "We only recommend a Balance Transfer when your total interest savings significantly outweigh the one-time transfer cost.",
  },
] as const;

const DOCUMENTS = [
  {
    title: "For Salaried Borrowers",
    items: [
      "PAN Card & Masked Aadhaar",
      "Last 3 Months Salary Slips",
      "Last 6 Months Salary Bank Statement",
      "Latest Form 16",
    ],
  },
  {
    title: "For Self-Employed / Business",
    items: [
      "PAN Card & Masked Aadhaar",
      "Last 2 Years ITR with Computation & P&L",
      "Last 12 Months Current/Savings Bank Statement",
      "GST / Udyam / Shop Act Proof",
    ],
  },
  {
    title: "Existing Loan & Property Papers",
    items: [
      "Existing Loan Sanction Letter & SOA (Statement of Account)",
      "List of Documents (LOD) & Foreclosure Letter (required during bank processing)",
    ],
  },
] as const;

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden>
      <path d="M5 10.4 8.2 13.6 15 6.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BalanceTransferTrust() {
  return (
    <section className="bg-white !py-12 dark:bg-darkmode sm:!py-16" aria-labelledby="bt-charges-heading">
      <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
        <div className="mb-8 text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary sm:text-xs">
            Transparent Charges Disclosure
          </span>
          <h2
            id="bt-charges-heading"
            className="mt-2 text-xl font-bold text-midnight_text dark:text-white sm:text-2xl md:text-3xl"
          >
            Transparent Process — <span className="theme-gradient-text">No Hidden Surprises</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
          {CHARGES.map((item, index) => (
            <article
              key={item.title}
              className="flex h-full flex-col rounded-2xl border border-[#E8ECF2] bg-white p-5 shadow-[0_8px_30px_rgba(66,54,251,0.08)] dark:border-dark_border dark:bg-darklight sm:p-6"
            >
              <span className="theme-gradient-bg mb-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white shadow-[0_6px_16px_rgba(66,54,251,0.35)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-base font-bold leading-snug text-midnight_text dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray dark:text-gray-400">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="theme-gradient-bg mt-10 rounded-3xl p-[1.5px] shadow-[0_16px_40px_rgba(66,54,251,0.12)] sm:mt-12">
          <div className="rounded-[22px] bg-white px-4 py-6 dark:bg-darklight sm:px-6 sm:py-8 lg:px-8">
            <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end">
              <h3 className="text-lg font-bold text-midnight_text dark:text-white sm:text-xl">Documents Needed Later</h3>
              <span className="inline-flex items-center rounded-full bg-[#E7F8F1] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#059669]">
                Not Required Today
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {DOCUMENTS.map((group) => (
                <div key={group.title} className="rounded-2xl border border-[#E8ECF2] bg-[#F7F8FC] p-4 dark:border-dark_border dark:bg-darkmode sm:p-5">
                  <h4 className="text-sm font-bold text-midnight_text dark:text-white sm:text-base">{group.title}</h4>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {group.items.map((doc) => (
                      <li key={doc} className="flex items-start gap-2.5 text-sm leading-snug text-midnight_text/90 dark:text-gray-300">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                          <CheckIcon />
                        </span>
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
