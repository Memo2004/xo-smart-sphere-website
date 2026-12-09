import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { segments } from "@/data/services";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { CtaBlock } from "@/components/CtaBlock";
import { Faq, type FaqItem } from "@/components/Faq";
import { Process } from "@/components/Process";
import { ServiceGroups } from "@/components/ServiceGroups";
import { Stats } from "@/components/Stats";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta.home" });
  return { ...pageMetadata({ locale, path: "", title: t("title"), description: t("description") }) };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const tf = await getTranslations("faq");

  return (
    <>
      {/* Hero */}
      <section className="container-x pt-10 pb-14 md:pt-14 md:pb-[72px] lg:pt-16 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="h1 max-w-[16ch]">{t("hero.title")}</h1>
            <p className="lead prose-measure mt-6">{t("hero.summary")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="btn btn-primary">
                {tc("bookConsultation")}
              </Link>
              <Link href="/services" className="btn btn-secondary">
                {tc("exploreServices")}
              </Link>
            </div>
          </div>

          <div>
            <h2 className="sr-only">{t("segments.title")}</h2>
            <ul className="grid grid-cols-2 gap-3 md:gap-4">
              {segments.map((segment, i) => (
                <li
                  key={segment.key}
                  className="lights-on photo-overlay relative aspect-square overflow-hidden rounded-[var(--radius-tile)] bg-bg-alt md:aspect-[4/3]"
                  style={{ "--i": i } as CSSProperties}
                >
                  <Image
                    src={segment.image}
                    alt={t(`segments.alt.${segment.key}`)}
                    fill
                    sizes="(max-width: 1023px) 50vw, 25vw"
                    quality={70}
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    loading={i < 2 ? "eager" : "lazy"}
                    className="object-cover"
                    style={{ objectPosition: segment.focus }}
                  />
                  <span className="absolute bottom-3 start-3 z-[1] font-heading text-lg font-bold text-white md:bottom-4 md:start-4 md:text-xl">
                    {t(`segments.${segment.key}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="services-title" className="section-y bg-bg-alt">
        <div className="container-x">
          <h2 id="services-title" className="h2">
            {t("services.title")}
          </h2>
          <p className="lead prose-measure mt-3 mb-10 md:mb-12">{t("services.intro")}</p>
          <ServiceGroups groupHeading="h3" />
        </div>
      </section>

      <Stats />

      <Process id="process-title" title={t("process.title")} intro={t("process.intro")} />

      <div className="bg-bg-alt">
        <Faq id="faq-title" title={t("faq.title")} items={tf.raw("home") as FaqItem[]} className="container-x section-y" />
      </div>

      <CtaBlock />
    </>
  );
}
