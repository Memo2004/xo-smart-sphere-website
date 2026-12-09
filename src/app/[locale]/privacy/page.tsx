import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { mailHref, site, telHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta.privacy" });
  return pageMetadata({ locale, path: "/privacy", title: t("title"), description: t("description") });
}

type Section = { title: string; text: string };

/** Replaces {email} / {phone} in a raw message with links. */
function withLinks(text: string, links: Record<string, ReactNode>): ReactNode {
  return text.split(/(\{\w+\})/g).map((part, i) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1];
    return <Fragment key={i}>{key && key in links ? links[key] : part}</Fragment>;
  });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as Section[];

  const links = {
    email: (
      <a href={mailHref} className="text-link break-anywhere">
        {site.email}
      </a>
    ),
    phone: (
      <a href={telHref} className="text-link" dir="ltr">
        {site.phone.display}
      </a>
    ),
  };

  return (
    <article className="container-x pt-10 pb-14 md:pt-14 md:pb-[72px] lg:pt-16 lg:pb-24">
      <h1 className="h1">{t("title")}</h1>
      <p className="muted mt-3">{t("updated")}</p>
      <p className="lead prose-measure mt-6">{t("intro")}</p>

      <div className="prose-measure mt-10 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="h3">{section.title}</h2>
            <p className="muted mt-2">{withLinks(section.text, links)}</p>
          </section>
        ))}
        <p className="border-t border-border pt-6">{withLinks(t.raw("contact") as string, links)}</p>
      </div>
    </article>
  );
}
