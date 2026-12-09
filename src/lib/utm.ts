// Lead source capture: UTM params and click IDs from the first landing of the session.

const KEY = "xo-attribution";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;

export type Attribution = Partial<Record<(typeof PARAMS)[number] | "landingPage" | "referrer", string>>;

export function captureAttribution(): void {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const params = new URLSearchParams(window.location.search);
    const data: Attribution = {
      landingPage: window.location.href.slice(0, 500),
      referrer: document.referrer.slice(0, 500) || undefined,
    };
    for (const p of PARAMS) {
      const v = params.get(p);
      if (v) data[p] = v.slice(0, 300);
    }
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage blocked: attribution is best effort.
  }
}

export function readAttribution(): Attribution {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}
