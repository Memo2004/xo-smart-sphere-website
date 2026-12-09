import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { Service } from "@/data/services";
import { Link } from "@/i18n/navigation";

type Props = {
  service: Service;
  headingLevel: "h3" | "h4";
};

/** The whole card is the link. Image on top (16:10). */
export async function ServiceCard({ service, headingLevel: Heading }: Props) {
  const locale = await getLocale();
  const t = await getTranslations("services.items");
  const tc = await getTranslations("common");
  const tEn = await getTranslations({ locale: "en", namespace: "services.items" });

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface transition-colors [@media(hover:hover)]:hover:border-primary"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-bg-alt">
        <Image
          src={service.image}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          quality={70}
          className="object-cover"
          style={{ objectPosition: service.focus }}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5 md:p-6">
        <Heading className="h3">
          {t(`${service.slug}.name`)}
          {locale === "ar" ? (
            <span className="mt-0.5 block font-body text-sm font-normal text-muted">
              <span lang="en" dir="ltr">
                {tEn(`${service.slug}.name`)}
              </span>
            </span>
          ) : null}
        </Heading>
        <p className="muted">{t(`${service.slug}.summary`)}</p>
        <span className="mt-auto pt-2 font-semibold text-primary underline-offset-4 [@media(hover:hover)]:group-hover:underline">
          {tc("viewDetails")}
        </span>
      </div>
    </Link>
  );
}
