import LoadingClock from "./LoadingClock";

/** Full-screen cover so the page underneath stays hidden while the clock runs. */
export default function PageLoadingCover({ marker = true }: { marker?: boolean }) {
  return (
    <div
      {...(marker ? { "data-page-loading": "" } : {})}
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="fixed inset-0 z-[1200] flex items-center justify-center"
      style={{ backgroundColor: "#F7F5FF" }}
    >
      <div className="flex flex-col items-center">
        <LoadingClock />
        <p className="mt-4 text-xs font-medium tracking-wide text-[#1B2A6B]">Please wait</p>
      </div>
    </div>
  );
}
