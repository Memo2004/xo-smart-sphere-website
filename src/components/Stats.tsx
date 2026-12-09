import { getTranslations } from "next-intl/server";
import { formatStat, site } from "@/config/site";

/** One quiet stats row: +50 clients, +10 engineers, +2 years of experience. */
export async function Stats() {
  const t = await getTranslations("home.stats");
  return (
    <section aria-labelledby="stats-title" className="border-y border-border bg-bg-alt">
      <div className="container-x py-10 md:py-12">
        <h2 id="stats-title" className="sr-only">
          {t("title")}
        </h2>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <dl className="grid grid-cols-3 gap-3 md:gap-8 lg:flex lg:gap-16">
            {site.stats.map((stat) => (
              <div key={stat.key} className="flex flex-col-reverse items-center justify-end gap-1 text-center">
                <dt className="text-sm text-muted md:text-base">{t(stat.key)}</dt>
                <dd className="font-heading text-[2rem] font-bold leading-none text-text md:text-5xl" dir="ltr">
                  <span className="inline-block">{formatStat(stat.value)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="max-w-[34ch] text-muted lg:text-end">{t("line")}</p>
        </div>
      </div>
    </section>
  );
}
