import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/admin/session";
import { matchIndiaState } from "@/app/lib/india/states";

type PostalOffice = {
  Name?: string;
  District?: string;
  State?: string;
  Block?: string;
};

export async function GET(_request: Request, context: { params: Promise<{ pin: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { pin } = await context.params;
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return NextResponse.json({ ok: false, error: "Invalid pincode" }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86_400 },
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: "Lookup failed" }, { status: 502 });
    }
    const body = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: PostalOffice[] | null;
    }>;
    const row = Array.isArray(body) ? body[0] : null;
    const office = row?.Status === "Success" ? row.PostOffice?.[0] : null;
    if (!office) {
      return NextResponse.json({ ok: false, error: "Pincode not found" }, { status: 404 });
    }
    const city = String(office.District || office.Block || "").trim();
    const state = matchIndiaState(String(office.State ?? ""));
    const area = String(office.Name || city).trim();
    return NextResponse.json({ ok: true, city, state, area });
  } catch {
    return NextResponse.json({ ok: false, error: "Lookup failed" }, { status: 502 });
  }
}
