import type { Metadata } from "next";
import { site, siteUrl } from "@/config/site";
import type { Locale } from "@/i18n/routing";

/** Absolute URL for a locale + path ("" for the home page, "/about", ...). */
export function localeUrl(locale: Locale, path: string): string {
  return `${siteUrl()}/${locale}${path}`;
}

export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: localeUrl(locale, path),
    languages: {
      en: localeUrl("en", path),
      ar: localeUrl("ar", path),
      "x-default": localeUrl("en", path),
    },
  };
}

type PageMetaInput = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
};

export function pageMetadata({ locale, path, title, description }: PageMetaInput): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      type: "website",
      url: localeUrl(locale, path),
      siteName: site.name,
      title: fullTitle,
      description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
