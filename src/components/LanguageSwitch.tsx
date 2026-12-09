"use client";

import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";

/**
 * Links to the same page in the other language. Label is written in the target language.
 * A plain <a> (full page load), not a client-side <Link>: switching locale changes <html lang/dir>
 * and fonts, and a soft navigation would make React re-create the root layout's inline <head> script.
 */
export function LanguageSwitch({ className = "", onNavigate }: { className?: string; onNavigate?: () => void }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <a
      href={getPathname({ href: pathname, locale: other })}
      hrefLang={other}
      lang={other}
      onClick={onNavigate}
      className={`inline-flex min-h-11 items-center rounded-full px-3 text-[0.9375rem] font-semibold text-text [@media(hover:hover)]:hover:text-primary ${className}`}
    >
      {t("otherLanguage")}
    </a>
  );
}
