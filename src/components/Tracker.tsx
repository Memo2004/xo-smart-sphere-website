"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { track } from "@/lib/analytics";
import { captureAttribution } from "@/lib/utm";

/**
 * Site-wide behaviour that needs JS but no UI:
 * - captures UTM params / click IDs on the first landing of the session,
 * - fires call_click / whatsapp_click for every tel: and wa.me link (event delegation),
 * - hides the floating WhatsApp button while any [data-hide-fab] element (e.g. a submit button) is on screen.
 */
export function Tracker() {
  const locale = useLocale();
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      const location = link.dataset.trackLocation ?? "link";
      if (href.startsWith("tel:")) track.callClick({ location, locale });
      else if (href.includes("wa.me/")) track.whatsappClick({ location, locale });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [locale]);

  useEffect(() => {
    const root = document.documentElement;
    const targets = document.querySelectorAll("[data-hide-fab]");
    if (!targets.length || !("IntersectionObserver" in window)) {
      root.removeAttribute("data-fab-hidden");
      return;
    }
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      if (visible.size) root.setAttribute("data-fab-hidden", "");
      else root.removeAttribute("data-fab-hidden");
    });
    targets.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.removeAttribute("data-fab-hidden");
    };
  }, [pathname]);

  return null;
}
