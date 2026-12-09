"use client";

import { useTranslations } from "next-intl";
import { isActive, NAV_ITEMS } from "@/config/nav";
import { Link, usePathname } from "@/i18n/navigation";

type Props = {
  variant: "bar" | "menu";
  onNavigate?: () => void;
};

export function NavLinks({ variant, onNavigate }: Props) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  if (variant === "bar") {
    return (
      <ul className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold transition-colors ${
                  active ? "text-primary" : "text-text [@media(hover:hover)]:hover:text-primary"
                }`}
              >
                {t(item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.key} className="border-b border-border">
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 items-center font-heading text-2xl font-bold ${active ? "text-primary" : "text-text"}`}
            >
              {t(item.key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
