import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getService, isServiceSlug, serviceSlugs, siblingServices } from "@/data/services";
import { Link } from "@/i18n/navigation";
import { type Locale, locales } from "@/i18n/routing";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/jsonld";
import { localeUrl, pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq, type FaqItem } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ServiceCard } from "@/components/ServiceCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => serviceSlugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  if (!isServiceSlug(slug)) return {};
  const t = await getTranslations({ locale, namespace: `services.items.${slug}` });
  return pageMetadata({ locale, path: `/services/${slug}`, title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ServicePage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const service = getService(slug);
  if (!service) notFound();
  setRequestLocale(locale);

  const t = await getTranslations(`services.items.${service.slug}`);
  const ts = await getTranslations("services");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tg = await getTranslations("groups");
  const tEn = await getTranslations({ locale: "en", namespace: `services.items.${service.slug}` });
  const name = t("name");
  const faq = t.raw("faq") as FaqItem[];
  const siblings = siblingServices(service.slug);

  return (
    <>
      <JsonLd
        data={[
          serviceJsonLd({ locale, slug: service.slug, name, description: t("metaDescription"), serviceType: tEn("name") }),
          breadcrumbJsonLd([
            { name: tn("home"), url: localeUrl(locale, "") },
            { name: tn("services"), url: localeUrl(locale, "/services") },
            { name, url: localeUrl(locale, `/services/${service.slug}`) },
          ]),
        ]}
      />

      <section className="container-x pt-6 pb-14 md:pt-8 md:pb-[72px] lg:pb-24">
        <Breadcrumbs
          label={tc("breadcrumb")}
          items={[{ name: tn("home"), href: "/" }, { name: tn("services"), href: "/services" }, { name }]}
        />

        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="mb-3 text-[0.9375rem] font-semibold text-primary">{tg(service.group)}</p>
            <h1 className="h1">{name}</h1>
            {locale === "ar" ? (
              <p className="mt-2 text-lg text-muted">
                <span lang="en" dir="ltr" className="inline-block">
                  {tEn("name")}
                </span>
              </p>
            ) : null}
            <p className="lead prose-measure mt-6">{t("lead")}</p>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-tile)] bg-bg-alt md:aspect-video lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-[4/3] lg:self-start">
            <Image
              src={service.image}
              alt={t("alt")}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              quality={80}
              preload
              fetchPriority="high"
              className="object-cover"
              style={{ objectPosition: service.focus }}
            />
          </div>

          <div className="lg:col-start-1 lg:row-start-2">
            <div className="prose-measure flex flex-col gap-4 text-muted">
              <p>{t("body1")}</p>
              <p>{t("body2")}</p>
            </div>
            <Link href={`/contact?service=${service.slug}`} className="btn btn-primary mt-8 w-full md:w-auto">
              {tc("requestService")}
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-bg-alt">
        <Faq id="service-faq" title={ts("faqTitle", { service: name })} items={faq} className="container-x section-y" />
      </div>

      {siblings.length ? (
        <section aria-labelledby="siblings-title" className="container-x section-y">
          <h2 id="siblings-title" className="h2 mb-8">
            {ts("siblingsTitle")}
          </h2>
          <ul className="grid gap-5 md:grid-cols-2 lg:max-w-[calc(66.666%+0.5rem)] lg:gap-6">
            {siblings.map((s) => (
              <li key={s.slug}>
                <ServiceCard service={s} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
