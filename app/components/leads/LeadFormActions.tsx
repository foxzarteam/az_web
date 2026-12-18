const BACK_ICON = (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
    <path d="M16 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NEXT_ICON = (
  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
    <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Bouncing → next to Check Eligibility CTAs. */
export function EligibilityCtaArrow({ className = "" }: { className?: string }) {
  return (
    <span className={`az-cta-arrow inline-flex items-center ${className}`} aria-hidden>
      {NEXT_ICON}
    </span>
  );
}

type LeadFormActionsProps = {
  submitting?: boolean;
  label: string;
  buttonClassName: string;
  /** When set, this row is Back plus the action button. */
  onBack?: () => void;
  backClassName?: string;
  /** Wrapper class for the Back + action row. Ignored for the single button. */
  rowClassName?: string;
  buttonType?: "button" | "submit";
  onPress?: (form: HTMLFormElement | null) => void;
  showNextIcon?: boolean;
};

/**
 * One lead-form action row.
 * No Back: the button label is usually Check Eligibility.
 * With Back: the other button says Next and can still submit.
 */
export default function LeadFormActions({
  submitting = false,
  label,
  buttonClassName,
  onBack,
  backClassName,
  rowClassName = "grid w-full grid-cols-2 gap-3",
  buttonType = "submit",
  onPress,
  showNextIcon = false,
}: LeadFormActionsProps) {
  const bounceArrow = showNextIcon || /^check eligibility/i.test(label.trim());
  const action = (
    <button
      type={buttonType}
      disabled={submitting}
      onClick={buttonType === "button" && onPress ? (event) => onPress(event.currentTarget.form) : undefined}
      className={`${buttonClassName} gap-2`}
    >
      {submitting ? (
        "Submitting…"
      ) : (
        <>
          <span>{label}</span>
          {bounceArrow ? <EligibilityCtaArrow /> : null}
        </>
      )}
    </button>
  );

  if (!onBack) return action;

  return (
    <div className={rowClassName}>
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onBack();
        }}
        className={backClassName}
      >
        {BACK_ICON}
        Back
      </button>
      {action}
    </div>
  );
}
