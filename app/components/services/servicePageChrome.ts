/** Shared apply-form control classes — keep field chrome identical across products. */

export function slugFromPathname(pathname: string): string {
  const m = pathname.match(/\/products\/([^/]+)/);
  return m?.[1]?.trim() ?? "";
}

export const SERVICE_INPUT_CLASS =
  "w-full min-h-10 shrink-0 px-3.5 py-2 rounded-xl border border-gray-300 dark:border-dark_border bg-white dark:bg-darkmode/80 text-base text-midnight_text dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/70";

export const SERVICE_MOBILE_SHELL_CLASS =
  "flex min-h-10 shrink-0 items-center overflow-hidden rounded-xl border border-gray-300 bg-white dark:border-dark_border dark:bg-darkmode/80";

export const SERVICE_MOBILE_INPUT_CLASS =
  "min-h-10 min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-midnight_text dark:text-white placeholder:text-gray-400 focus:outline-none";
