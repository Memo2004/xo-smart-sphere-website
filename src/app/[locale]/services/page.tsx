import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { CtaBlock } from "@/components/CtaBlock";
import { ServiceGroups } from "@/components/ServiceGroups";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta.services" });
  return pageMetadata({ locale, path: "/services", title: t("title"), description: t("description") });
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("services");

  return (
    <>
      <section className="container-x pt-10 pb-12 md:pt-14 md:pb-14 lg:pt-16">
        <h1 className="h1">{t("title")}</h1>
        <p className="lead prose-measure mt-6">{t("intro")}</p>
      </section>
      <section className="container-x pb-14 md:pb-[72px] lg:pb-24">
        <ServiceGroups groupHeading="h2" />
      </section>
      <CtaBlock />
    </>
  );
}
