export type PartnerServiceOption = {
  sortOrder: number;
  title: string;
  slug?: string;
};

function rowIsActive(row: Record<string, unknown>): boolean {
  if (typeof row.is_active === "boolean") return row.is_active;
  if (typeof row.isActive === "boolean") return row.isActive;
  const raw = row.is_active ?? row.isActive;
  if (raw === 0 || raw === "0" || raw === "false") return false;
  return true;
}

/** Map category rows from the products table — only active ones. */
export function serviceRowsToActiveOptions(rows: Record<string, unknown>[]): PartnerServiceOption[] {
  return rows
    .map((row) => {
      if (!rowIsActive(row)) return null;
      const sortOrder = Number(row.sortOrder ?? row.sort_order);
      const title = String(row.title ?? "").trim();
      const slug = String(row.slug ?? "").trim().toLowerCase();
      if (!Number.isFinite(sortOrder) || !title) return null;
      return { sortOrder, title, slug: slug || undefined };
    })
    .filter((o): o is PartnerServiceOption => o != null)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}
