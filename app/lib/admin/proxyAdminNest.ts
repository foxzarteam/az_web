import "server-only";
import { NextResponse } from "next/server";
import { readJsonBody } from "@/app/lib/httpJson";
import { toPublicClientError } from "@/app/lib/publicClientError";
import { adminInternalHeaders } from "./adminInternalKey";
import { nestApiBase } from "@/app/lib/server/nestBase";
import type { AdminSession } from "./session";

type NestErrorBody = {
  message?: string;
  error?: string;
  code?: string;
  leadStatusSaved?: boolean;
  field?: string;
  success?: boolean;
};

export async function proxyAdminToNest(opts: {
  session: AdminSession;
  nestPath: string;
  method: string;
  body?: unknown;
  fallbackError: string;
  successStatus?: number;
  passThroughError?: boolean;
  /** Browser IP from the Next request — forwarded so Nest does not store the AWS host. */
  clientIp?: string | null;
}): Promise<NextResponse> {
  const base = nestApiBase();
  if (!base) {
    return NextResponse.json({ error: "API not configured" }, { status: 503 });
  }

  const method = opts.method.toUpperCase();
  const hasBody = opts.body !== undefined && method !== "GET" && method !== "HEAD";
  const headers = {
    ...(adminInternalHeaders(hasBody, {
      sub: opts.session.sub,
      email: opts.session.email,
      role: opts.session.role,
    }) as Record<string, string>),
  };
  const ip = String(opts.clientIp ?? "").trim().slice(0, 45);
  if (ip && ip !== "unknown") {
    headers["x-az-client-ip"] = ip;
    headers["x-forwarded-for"] = ip;
    headers["x-real-ip"] = ip;
  }

  try {
    const res = await fetch(`${base}${opts.nestPath}`, {
      method,
      headers,
      ...(hasBody ? { body: JSON.stringify(opts.body) } : {}),
      cache: "no-store",
    });

    const data = await readJsonBody<NestErrorBody>(res);

    if (!res.ok || data.success === false) {
      const raw = data.message ?? data.error;
      const payload: Record<string, unknown> = {
        error: opts.passThroughError
          ? String(Array.isArray(raw) ? raw.join(", ") : raw ?? opts.fallbackError).slice(0, 800)
          : toPublicClientError(raw, opts.fallbackError),
      };
      if (data.code) payload.code = data.code;
      if (data.field) payload.field = data.field;
      if (typeof data.leadStatusSaved === "boolean") {
        payload.leadStatusSaved = data.leadStatusSaved;
      }
      return NextResponse.json(payload, {
        status: res.ok ? 400 : res.status,
      });
    }

    return NextResponse.json(data, { status: opts.successStatus ?? res.status });
  } catch {
    return NextResponse.json({ error: "Cannot reach API" }, { status: 503 });
  }
}
