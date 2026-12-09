// POST /lead: validate → honeypot → rate limit → forward to the Google Apps Script web app.
// Lives outside [locale] and is excluded from the i18n proxy matcher. Only POST is exported, so GET returns 405.
import { leadSchema } from "@/lib/lead-schema";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot: a bot filled the hidden field. Pretend success and drop the lead.
  if (body && typeof body === "object" && "company" in body) {
    const company = (body as { company?: unknown }).company;
    if (typeof company === "string" && company.trim() !== "") return json({ ok: true });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json({ ok: false, error: "validation", fields: parsed.error.issues.map((i) => i.path.join(".")) }, 400);
  }

  if (!limiter.check(clientIp(request.headers))) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const secret = process.env.LEAD_SHARED_SECRET;
  if (!scriptUrl || !secret) {
    console.error("[lead] GOOGLE_SCRIPT_URL or LEAD_SHARED_SECRET is not set; lead not delivered.");
    return json({ ok: false, error: "not_configured" }, 503);
  }

  const { company: _honeypot, meta, ...lead } = parsed.data;
  void _honeypot;
  const payload = {
    secret,
    ...lead,
    locale: meta.locale,
    page: meta.page ?? "",
    referrer: meta.referrer ?? "",
    landingPage: meta.landingPage ?? "",
    utm_source: meta.utm_source ?? "",
    utm_medium: meta.utm_medium ?? "",
    utm_campaign: meta.utm_campaign ?? "",
    utm_content: meta.utm_content ?? "",
    utm_term: meta.utm_term ?? "",
    gclid: meta.gclid ?? "",
    fbclid: meta.fbclid ?? "",
    clientTimestamp: meta.timestamp ?? "",
  };

  try {
    // Apps Script answers with a redirect to the script output; fetch follows it.
    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    const result = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !result?.ok) {
      console.error("[lead] Apps Script rejected the lead", res.status, result?.error);
      return json({ ok: false, error: "upstream" }, 502);
    }
  } catch (error) {
    console.error("[lead] Could not reach Apps Script", error);
    return json({ ok: false, error: "upstream" }, 502);
  }

  return json({ ok: true });
}
