"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { site, telHref, whatsappHref } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { CloseIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { LanguageSwitch } from "./LanguageSwitch";
import { LogoMark } from "./LogoMark";
import { NavLinks } from "./NavLinks";

/** Full-screen menu for phone and tablet (below lg). */
export function MobileMenu() {
  const t = useTranslations("common");
  const tw = useTranslations("whatsapp");
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  const close = useCallback(() => setOpen(false), []);

  // Close when the route changes (e.g. browser back).
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      setOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      root.removeAttribute("data-menu-open");
      root.style.overflow = "";
      return;
    }
    root.setAttribute("data-menu-open", "");
    root.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.removeAttribute("data-menu-open");
      root.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={t("menu")}
        className="inline-flex size-11 items-center justify-center rounded-full border border-input text-text"
      >
        <MenuIcon size={22} />
      </button>

      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("menu")}
        data-open={open}
        inert={!open}
        className="menu-panel fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bg"
      >
        <div className="container-x flex h-16 shrink-0 items-center justify-between gap-3 md:h-20">
          <Link href="/" onClick={close} className="flex min-h-11 items-center gap-2">
            <LogoMark className="h-7 w-auto" />
            <span className="font-heading text-[0.9375rem] font-bold xs:text-base">{site.name}</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              close();
              buttonRef.current?.focus();
            }}
            aria-label={t("closeMenu")}
            className="inline-flex size-11 items-center justify-center rounded-full border border-input text-text"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <nav aria-label={t("mainNav")} className="container-x pt-4">
          <NavLinks variant="menu" onNavigate={close} />
        </nav>

        <div className="container-x flex flex-col gap-3 py-8">
          <LanguageSwitch onNavigate={close} className="self-start px-0 text-lg" />
          <Link href="/contact" onClick={close} className="btn btn-primary mt-2 w-full">
            {t("bookConsultation")}
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <a href={telHref} data-track-location="menu" className="btn btn-secondary w-full">
              <PhoneIcon size={18} />
              {t("callUs")}
            </a>
            <a
              href={whatsappHref(tw("greeting"))}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="menu"
              className="btn btn-secondary w-full"
            >
              <WhatsAppIcon size={18} />
              {t("whatsapp")}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
