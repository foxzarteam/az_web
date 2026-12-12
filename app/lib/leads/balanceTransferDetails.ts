const JSON_FIELDS = [
  ["loanType", "Existing loan type"],
  ["bank", "Current bank / NBFC"],
  ["balance", "Outstanding loan amount"],
  ["rate", "Current interest rate"],
  ["topup", "Top-up requirement"],
  ["emiDuration", "EMI duration"],
  ["emiTrack", "EMI payment track"],
  ["employment", "Employment type"],
  ["income", "Monthly income"],
  ["leadQuality", "Lead quality"],
] as const;

const NOTE_LABELS = [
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

function rowsFromNotes(notes: string): BalanceTransferDetail[] {
  const byLabel = new Map<string, string>();
  for (const line of notes.split("\n")) {
    const split = line.indexOf(": ");
    if (split <= 0) continue;
    byLabel.set(line.slice(0, split).trim(), line.slice(split + 2).trim());
  }
  return NOTE_LABELS.flatMap((label) => {
    const value = byLabel.get(label);
    return value ? [{ label, value }] : [];
  });
}

export function balanceTransferDetailRows(
  source: string | object | null | undefined,
): BalanceTransferDetail[] {
  if (source && typeof source === "object") {
    const record = source as Record<string, unknown>;
    const fromFields = JSON_FIELDS.flatMap(([key, label]) => {
      const value = String(record[key] ?? "").trim();
      return value ? [{ label, value }] : [];
    });
    if (fromFields.length) return fromFields;
    return rowsFromNotes(String(record.notes ?? "").trim());
  }
  return rowsFromNotes(String(source ?? "").trim());
}

export function balanceTransferDetailValue(
  source: string | object | null | undefined,
  label: string,
): string {
  return balanceTransferDetailRows(source).find((row) => row.label === label)?.value ?? "";
}
