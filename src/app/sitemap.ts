import type { MetadataRoute } from "next";
import { serviceSlugs } from "@/data/services";
import { locales } from "@/i18n/routing";
import { localeUrl } from "@/lib/seo";

const STATIC_PATHS = ["", "/about", "/services", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...STATIC_PATHS, ...serviceSlugs.map((slug) => `/services/${slug}`)];
  const lastModified = new Date();

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: localeUrl(locale, path),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path.startsWith("/services") ? 0.8 : path === "/privacy" ? 0.3 : 0.7,
      alternates: {
        languages: {
          en: localeUrl("en", path),
          ar: localeUrl("ar", path),
          "x-default": localeUrl("en", path),
        },
      },
    })),
  );
}
