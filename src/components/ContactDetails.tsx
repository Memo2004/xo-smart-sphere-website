import { getLocale, getTranslations } from "next-intl/server";
import { mailHref, site, telHref, whatsappHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { SocialLinks } from "./SocialLinks";

export async function ContactDetails() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("contact");
  const tc = await getTranslations("common");
  const tw = await getTranslations("whatsapp");

  const rows = [
    { key: "call", label: tc("callUs"), value: site.phone.display, href: telHref, Icon: PhoneIcon, ltr: true },
    { key: "wa", label: tc("whatsapp"), value: site.phone.display, href: whatsappHref(tw("greeting")), Icon: WhatsAppIcon, ltr: true, external: true },
    { key: "email", label: tc("email"), value: site.email, href: mailHref, Icon: MailIcon, ltr: true },
  ];

  return (
    <section aria-labelledby="details-title" className="rounded-[var(--radius-card)] border border-border bg-bg-alt p-6 md:p-8">
      <h2 id="details-title" className="h3">
        {t("detailsTitle")}
      </h2>
      <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-1">
        {rows.map(({ key, label, value, href, Icon, ltr, external }) => (
          <li key={key}>
            <a
              href={href}
              data-track-location="contact"
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex min-h-11 items-start gap-4"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
                <Icon size={20} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm text-muted">{label}</span>
                <span dir={ltr ? "ltr" : undefined} className="break-anywhere self-start font-semibold text-text [@media(hover:hover)]:group-hover:text-primary">
                  {value}
                </span>
              </span>
            </a>
          </li>
        ))}
        <li className="md:col-span-2 lg:col-span-1">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
              <PinIcon size={20} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm text-muted">{tc("address")}</span>
              <span className="font-semibold text-text">{site.address[locale]}</span>
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-1 inline-flex min-h-11 items-center">
                {tc("openMaps")}
                <span className="sr-only"> {tc("opensInNewTab")}</span>
              </a>
            </span>
          </div>
        </li>
      </ul>
      <div className="mt-6 border-t border-border pt-6">
        <h3 className="mb-3 font-heading text-base font-bold">{t("follow")}</h3>
        <SocialLinks tone="light" newTabLabel={tc("opensInNewTab")} />
      </div>
    </section>
  );
}
