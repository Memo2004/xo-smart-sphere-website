import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { whatsappHref } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { WhatsAppIcon } from "./icons";

/** Closing CTA "Ready to transform your space?" over the background photo. Centered. */
export async function CtaBlock() {
  const t = await getTranslations("home.cta");
  const tc = await getTranslations("common");
  const tw = await getTranslations("whatsapp");

  return (
    <section aria-labelledby="cta-title" className="section-y">
      <div className="container-x">
        <div className="relative isolate overflow-hidden rounded-[var(--radius-cta)] bg-deep px-6 py-16 text-center md:px-12 md:py-20 lg:py-24">
          <Image
            src="/images/cta-background.jpg"
            alt=""
            fill
            sizes="(max-width: 1440px) 100vw, 1312px"
            quality={70}
            className="-z-10 object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(5,11,51,0.72)]" />
          <h2 id="cta-title" className="h2 mx-auto max-w-[20ch] text-white">
            {t("title")}
          </h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-lg text-white/85">{t("text")}</p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 md:flex-row md:items-center">
            <Link href="/contact" className="btn btn-primary">
              {tc("bookConsultation")}
            </Link>
            <a
              href={whatsappHref(tw("greeting"))}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="cta"
              className="btn btn-on-dark"
            >
              <WhatsAppIcon size={18} />
              {tc("messageWhatsapp")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
