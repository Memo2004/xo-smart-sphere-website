import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./LanguageSwitch";
import { LogoMark } from "./LogoMark";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export async function Header() {
  const t = await getTranslations("common");
  // Short "Book" label on phones under 480px in both languages, so the wordmark is never cut off.
  const shortLabel = "sm:hidden";
  const longLabel = "hidden sm:inline";

  return (
    <header className="sticky top-0 z-50 border-b border-border">
      {/* The blur sits on its own layer: backdrop-filter on the header itself would make it the containing
          block for the fixed full-screen menu and squeeze the menu to the header's height. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/80" />
      <div className="container-x flex h-16 items-center justify-between gap-2 md:h-20">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2 lg:gap-2.5">
          <LogoMark className="h-7 w-auto shrink-0 md:h-8" />
          <span
            lang="en"
            dir="ltr"
            className="truncate font-heading text-[0.9375rem] font-bold leading-none xs:text-base md:text-lg"
          >
            {site.name}
          </span>
        </Link>

        <nav aria-label={t("mainNav")} className="hidden lg:block">
          <NavLinks variant="bar" />
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <div className="hidden lg:block">
            <LanguageSwitch />
          </div>
          <Link href="/contact" className="btn btn-primary btn-sm px-3.5 xs:px-[1.125rem]">
            <span className={shortLabel}>{t("bookShort")}</span>
            <span className={longLabel}>{t("bookConsultation")}</span>
          </Link>
          <div className="lg:hidden">
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
