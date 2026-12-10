import { getLocale, getTranslations } from "next-intl/server";
import { mailHref, site, telHref } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { MailIcon, PhoneIcon, PinIcon } from "./icons";
import { LogoMark } from "./LogoMark";
import { NAV_ITEMS } from "@/config/nav";
import { SocialLinks } from "./SocialLinks";

export async function Footer() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const tc = await getTranslations("common");
  const tn = await getTranslations("nav");
  const ti = await getTranslations("intro");
  const year = new Date().getFullYear();

  const linkClass = "inline-flex min-h-11 items-center text-white/80 [@media(hover:hover)]:hover:text-white";

  return (
    <footer className="bg-deep text-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 md:py-16 lg:grid-cols-4 lg:gap-12">
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 self-start">
            <LogoMark tone="white" className="h-8 w-auto" />
            <span className="font-heading text-lg font-bold">{site.name}</span>
          </Link>
          <p className="max-w-xs text-white/75">{locale === "ar" ? ti("tagline") : site.tagline}</p>
        </div>

        <div>
          <h2 className="mb-3 font-heading text-base font-bold text-white">{t("pages")}</h2>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className={linkClass}>
                  {tn(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className={linkClass}>
                {t("privacy")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-heading text-base font-bold text-white">{t("contact")}</h2>
          <ul className="flex flex-col gap-1">
            <li>
              <a href={telHref} data-track-location="footer" className={`${linkClass} gap-2.5`}>
                <PhoneIcon size={18} className="shrink-0 text-accent" />
                <span dir="ltr">{site.phone.display}</span>
              </a>
            </li>
            <li>
              <a href={mailHref} className={`${linkClass} gap-2.5 break-anywhere`}>
                <MailIcon size={18} className="shrink-0 text-accent" />
                <span>{site.email}</span>
              </a>
            </li>
            <li>
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} items-start gap-2.5 py-2`}>
                <PinIcon size={18} className="mt-1 shrink-0 text-accent" />
                <span>
                  {site.address[locale]}
                  <span className="sr-only"> {tc("opensInNewTab")}</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-heading text-base font-bold text-white">{t("follow")}</h2>
          <SocialLinks tone="dark" newTabLabel={tc("opensInNewTab")} />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-6 text-sm text-white/70">{t("rights", { year })}</div>
      </div>
    </footer>
  );
}
