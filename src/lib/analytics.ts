// Fires events to GA4 and Meta Pixel when they are loaded. Safe to call when they aren't.

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function send(gaEvent: string, pixelEvent: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", gaEvent, params);
  window.fbq?.("track", pixelEvent, params);
}

export const track = {
  lead: (params: { service: string; has_unit_type: boolean; locale: string }) =>
    send("generate_lead", "Lead", params),
  whatsappClick: (params: { location: string; locale: string }) => send("whatsapp_click", "Contact", params),
  callClick: (params: { location: string; locale: string }) => send("call_click", "Contact", params),
};
