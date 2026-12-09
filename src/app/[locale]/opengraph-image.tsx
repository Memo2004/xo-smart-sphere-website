import { getTranslations } from "next-intl/server";
import { isLocale, locales } from "@/i18n/routing";
import { OG_SIZE, renderOg } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "XO Smart Sphere";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const t = await getTranslations({ locale, namespace: "home.hero" });
  return renderOg({ title: t("title"), rtl: locale === "ar" });
}
