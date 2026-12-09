import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { site } from "@/config/site";
import { serviceSlugs, type ServiceSlug } from "@/data/services";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { ContactDetails } from "@/components/ContactDetails";
import { LeadForm } from "@/components/LeadForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta.contact" });
  return pageMetadata({
    locale,
    path: "/contact",
    title: t("title"),
    description: t("description", { phone: site.phone.display, email: site.email }),
  });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const ts = await getTranslations("services.items");
  const serviceNames = Object.fromEntries(serviceSlugs.map((slug) => [slug, ts(`${slug}.name`)])) as Record<ServiceSlug, string>;

  return (
    <section className="container-x pt-10 pb-24 md:pt-14 md:pb-[72px] lg:pt-16 lg:pb-24">
      <h1 className="h1">{t("title")}</h1>
      <p className="lead prose-measure mt-6">{t("intro")}</p>
      <p className="muted mt-2">{t("area")}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <LeadForm serviceNames={serviceNames} />
        </div>
        <div className="lg:col-span-5">
          <ContactDetails />
        </div>
      </div>
    </section>
  );
}
