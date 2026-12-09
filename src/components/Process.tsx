import { getTranslations } from "next-intl/server";

const STEPS = ["consultation", "design", "installation"] as const;

type Props = {
  title: string;
  intro: string;
  id: string;
  className?: string;
};

/** 3 steps: vertical numbered list with a connector line on phone, 3 columns from md. */
export async function Process({ title, intro, id, className = "" }: Props) {
  const t = await getTranslations("process");
  return (
    <section aria-labelledby={id} className={`section-y ${className}`}>
      <div className="container-x">
        <h2 id={id} className="h2">
          {title}
        </h2>
        <p className="lead prose-measure mt-3">{intro}</p>
        <ol className="mt-10 grid gap-0 md:grid-cols-3 md:gap-8 lg:gap-12">
          {STEPS.map((step, i) => (
            <li key={step} className="relative flex gap-5 pb-10 last:pb-0 md:flex-col md:gap-4 md:pb-0">
              {/* connector line (phone only) */}
              {i < STEPS.length - 1 ? (
                <span aria-hidden="true" className="absolute start-[23px] top-12 bottom-0 w-px bg-border md:hidden" />
              ) : null}
              <span
                aria-hidden="true"
                className="relative z-[1] flex size-12 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-bg font-heading text-lg font-bold text-primary"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="h3">
                  <span className="sr-only">{i + 1}. </span>
                  {t(`${step}.title`)}
                </h3>
                <p className="muted mt-2">{t(`${step}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
