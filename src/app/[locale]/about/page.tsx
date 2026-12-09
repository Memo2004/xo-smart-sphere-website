import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { CtaBlock } from "@/components/CtaBlock";
import { CheckIcon } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: "meta.about" });
  return pageMetadata({ locale, path: "/about", title: t("title"), description: t("description") });
}

type Point = { title: string; text: string };

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const tIntro = await getTranslations("intro");
  const points = t.raw("why.points") as Point[];

  return (
    <>
      {/* Hero: tagline + factual summary */}
      <section className="container-x pt-10 pb-14 md:pt-14 md:pb-[72px] lg:pt-16 lg:pb-20">
        <h1 className="h1 max-w-[20ch]">{locale === "ar" ? tIntro("tagline") : site.tagline}</h1>
        <p className="lead prose-measure mt-6">{t("summary")}</p>
      </section>

      {/* What XO stands for */}
      <section aria-labelledby="name-title" className="border-y border-border bg-bg-alt">
        <div className="container-x grid gap-6 py-12 md:py-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <h2 id="name-title" className="h2">
              {t("name.title")}
            </h2>
            <p lang="en" dir="ltr" className="mt-4 font-heading text-xl font-bold text-text md:text-2xl">
              {site.fullName}
            </p>
          </div>
          <p className="lead prose-measure self-center">{t("name.text")}</p>
        </div>
      </section>

      {/* Our story */}
      <section aria-labelledby="story-title" className="section-y">
        <div className="container-x">
          <h2 id="story-title" className="h2">
            {t("story.title")}
          </h2>
          <div className="prose-measure mt-6 flex flex-col gap-4 text-muted">
            <p>{t("story.p1")}</p>
            <p>{t("story.p2")}</p>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section aria-labelledby="why-title" className="section-y bg-bg-alt">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="why-title" className="h2">
              {t("why.title")}
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {points.map((point) => (
                <li key={point.title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
                    <CheckIcon size={20} />
                  </span>
                  <div>
                    <h3 className="h3">{point.title}</h3>
                    <p className="muted mt-1">{point.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-tile)] bg-surface">
            <Image
              src="/images/about-control-tablet.jpg"
              alt={t("why.alt")}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              quality={70}
              className="object-cover"
              style={{ objectPosition: "55% 50%" }}
            />
          </div>
        </div>
      </section>

      <CtaBlock />
    </>
  );
}
