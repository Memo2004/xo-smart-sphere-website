import { faqJsonLd } from "@/lib/jsonld";
import { PlusIcon } from "./icons";
import { JsonLd } from "./JsonLd";

export type FaqItem = { q: string; a: string };

type Props = {
  id: string;
  title: string;
  items: FaqItem[];
  className?: string;
};

/** Accessible accordion on native <details>/<summary> (works without JS) + FAQPage JSON-LD. */
export function Faq({ id, title, items, className = "" }: Props) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="max-w-[760px]">
        <h2 id={id} className="h2">
          {title}
        </h2>
        <div className="mt-8 border-t border-border">
          {items.map((item) => (
            <details key={item.q} className="faq-item border-b border-border">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4 font-heading text-lg font-bold text-text">
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className="faq-icon inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-input text-primary"
                >
                  <PlusIcon size={18} />
                </span>
              </summary>
              <p className="muted prose-measure pb-5">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={faqJsonLd(items)} />
    </section>
  );
}
