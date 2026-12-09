// Structured data builders (schema.org JSON-LD). Never add ratings, reviews, prices or awards.
import { site, siteUrl } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { localeUrl } from "./seo";

export const orgId = () => `${siteUrl()}/#organization`;

export function organizationJsonLd(locale: Locale, opts: { description: string; services: string[] }) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": orgId(),
    name: site.name,
    alternateName: site.fullName,
    slogan: site.tagline,
    description: opts.description,
    url: localeUrl(locale, ""),
    logo: `${base}/logo.png`,
    image: `${base}/images/segment-homes.jpg`,
    telephone: site.phone.e164,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    hasMap: site.mapsUrl,
    areaServed: { "@type": "Country", name: "Egypt" },
    sameAs: Object.values(site.social),
    knowsAbout: opts.services,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: site.phone.e164,
      email: site.email,
      contactType: "customer service",
      areaServed: "EG",
      availableLanguage: ["en", "ar"],
    },
    inLanguage: locale,
  };
}

export function serviceJsonLd(opts: { locale: Locale; slug: string; name: string; description: string; serviceType: string }) {
  const url = localeUrl(opts.locale, `/services/${opts.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url,
    provider: { "@id": orgId() },
    areaServed: { "@type": "Country", name: "Egypt" },
    inLanguage: opts.locale,
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
