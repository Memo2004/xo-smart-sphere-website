import { getTranslations } from "next-intl/server";
import { isServiceSlug, serviceSlugs } from "@/data/services";
import { isLocale, locales } from "@/i18n/routing";
import { OG_SIZE, renderOg } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "XO Smart Sphere service";

export function generateStaticParams() {
  return locales.flatMap((locale) => serviceSlugs.map((slug) => ({ locale, slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const safeSlug = isServiceSlug(slug) ? slug : "lighting-control";
  const t = await getTranslations({ locale, namespace: "services.items" });
  const tg = await getTranslations({ locale, namespace: "nav" });
  return renderOg({ title: t(`${safeSlug}.name`), eyebrow: tg("services"), rtl: locale === "ar" });
}
