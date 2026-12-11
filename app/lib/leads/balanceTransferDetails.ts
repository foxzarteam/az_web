const LABELS = [
  "Existing loan type",
  "Current bank / NBFC",
  "Outstanding loan amount",
  "Current interest rate",
  "Top-up requirement",
  "EMI duration",
  "EMI payment track",
  "Employment type",
  "Monthly income",
  "Property pincode",
  "Lead quality",
  "Indicative savings",
] as const;

export type BalanceTransferDetail = { label: string; value: string };

export function balanceTransferDetailRows(notes: string | null | undefined): BalanceTransferDetail[] {
  const text = String(notes ?? "").trim();
  if (!text) return [];
  const byLabel = new Map<string, string>();
  for (const line of text.split("\n")) {
    const split = line.indexOf(": ");
    if (split <= 0) continue;
    byLabel.set(line.slice(0, split).trim(), line.slice(split + 2).trim());
  }
  return LABELS.flatMap((label) => {
    const value = byLabel.get(label);
    return value ? [{ label, value }] : [];
  });
}

export function balanceTransferDetailValue(notes: string | null | undefined, label: string): string {
  return balanceTransferDetailRows(notes).find((row) => row.label === label)?.value ?? "";
}
