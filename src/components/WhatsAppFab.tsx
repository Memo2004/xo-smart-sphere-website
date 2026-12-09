import { getTranslations } from "next-intl/server";
import { whatsappHref } from "@/config/site";
import { WhatsAppIcon } from "./icons";

/** Floating WhatsApp button: bottom-end corner (right in LTR, left in RTL). */
export async function WhatsAppFab() {
  const t = await getTranslations("whatsapp");
  return (
    <a
      href={whatsappHref(t("greeting"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("fabLabel")}
      data-track-location="fab"
      className="wa-fab inline-flex size-14 items-center justify-center rounded-full bg-[#1C9E4B] text-white shadow-[0_8px_24px_rgba(5,11,51,0.28)] md:size-[60px]"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
