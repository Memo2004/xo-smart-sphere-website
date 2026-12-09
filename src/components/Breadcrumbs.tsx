import { Link } from "@/i18n/navigation";
import { ChevronIcon } from "./icons";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.9375rem] text-muted">
        {items.map((item, i) => (
          <li key={item.name} className="flex items-center gap-1">
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-11 items-center underline-offset-4 [@media(hover:hover)]:hover:text-primary [@media(hover:hover)]:hover:underline">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-11 items-center font-semibold text-text">
                {item.name}
              </span>
            )}
            {i < items.length - 1 ? <ChevronIcon size={16} className="flip-rtl shrink-0 opacity-60" /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
