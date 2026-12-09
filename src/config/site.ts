// Single source of truth for company facts (CLAUDE.md section 1).
// No component may hard-code a phone number, email, address, URL or stat.

const PHONE_E164 = "+201021260910";

const ADDRESS_EN = "Mokattam - Street 9, Building 9116, Cairo, Egypt";

export const site = {
  name: "XO Smart Sphere",
  fullName: "eXperience Orchestration Smart Sphere",
  tagline: "Transforming Spaces Through Intelligent Technology.",
  domain: "xosmartsphere.com",

  phone: {
    /** For tel: links and schema. */
    e164: PHONE_E164,
    /** For display. Same everywhere (NAP consistency). */
    display: "+20 102 126 0910",
    /** wa.me wants digits only. */
    whatsapp: PHONE_E164.replace(/\D/g, ""),
  },

  email: "support@xosmartsphere.com",

  address: {
    en: ADDRESS_EN,
    ar: "المقطم - شارع 9، مبنى 9116، القاهرة، مصر",
    street: "Street 9, Building 9116",
    locality: "Mokattam",
    region: "Cairo",
    postalCode: "11571",
    country: "EG",
  },

  /** The office's Google Maps listing (owner's share link; opens the "XO Smart Sphere" place pin). */
  mapsUrl: "https://maps.app.goo.gl/tEdBdbWxkrz3Hp6h7",

  social: {
    facebook: "https://www.facebook.com/share/1A4X8VcDKd/",
    instagram: "https://www.instagram.com/xosmartsphere",
    tiktok: "https://www.tiktok.com/@xosmartsphere",
    linkedin: "https://www.linkedin.com/company/xo-smart-sphere/",
  },

  /** Proof points, shown as "+50 clients", "+10 engineers", "+2 years of experience" (formatStat). */
  stats: [
    { key: "clients", value: 50 },
    { key: "engineers", value: 10 },
    { key: "years", value: 2 },
  ],
} as const;

export type StatKey = (typeof site.stats)[number]["key"];

/** "+50" in both languages (owner's choice). */
export function formatStat(value: number): string {
  return `+${value}`;
}

/** Absolute base URL from env, without trailing slash. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || `https://${site.domain}`;
  return raw.replace(/\/+$/, "");
}

export const telHref = `tel:${site.phone.e164}`;
export const mailHref = `mailto:${site.email}`;

export function whatsappHref(text?: string): string {
  const base = `https://wa.me/${site.phone.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
