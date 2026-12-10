"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { site, telHref, whatsappHref } from "@/config/site";
import { isServiceSlug, type ServiceSlug } from "@/data/services";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { track } from "@/lib/analytics";
import { type LeadField, leadSchema, MESSAGE_MAX } from "@/lib/lead-schema";
import { readAttribution } from "@/lib/utm";
import { AlertIcon, CheckIcon, CloseIcon, PhoneIcon, WhatsAppIcon } from "./icons";

type Values = Record<LeadField, string>;
type Status = "idle" | "sending" | "success" | "failure" | "rate";

const EMPTY: Values = { name: "", phone: "", unitType: "", message: "" };
const FIELD_ORDER: LeadField[] = ["name", "phone", "unitType", "message"];

const noopSubscribe = () => () => {};
function readServiceFromUrl(): ServiceSlug | "" {
  const slug = new URLSearchParams(window.location.search).get("service");
  return isServiceSlug(slug) ? slug : "";
}

type Props = {
  /** Localized service names, keyed by slug (for the "About:" chip and the WhatsApp hand-off). */
  serviceNames: Record<ServiceSlug, string>;
};

export function LeadForm({ serviceNames }: Props) {
  const t = useTranslations("form");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<LeadField, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  // Service comes from the page the visitor came from: /contact?service=<slug>. Empty during prerender.
  const urlService = useSyncExternalStore(noopSubscribe, readServiceFromUrl, () => "" as const);
  const [serviceRemoved, setServiceRemoved] = useState(false);
  const service: ServiceSlug | "" = serviceRemoved ? "" : urlService;
  const [sentSnapshot, setSentSnapshot] = useState<{ name: string; unitType: string; service: ServiceSlug | "" } | null>(null);

  const honeypotRef = useRef<HTMLInputElement>(null);
  const fieldRefs = useRef<Partial<Record<LeadField, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") successHeadingRef.current?.focus();
  }, [status]);

  function validate(v: Values) {
    const result = leadSchema.safeParse({ ...v, service, meta: { locale } });
    const next: Partial<Record<LeadField, string>> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0] as LeadField;
        if (FIELD_ORDER.includes(field) && !next[field]) next[field] = issue.message;
      }
    }
    return next;
  }

  function onChange(field: LeadField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(validate(next));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setSubmitted(true);

    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    const firstInvalid = FIELD_ORDER.find((f) => fieldErrors[f]);
    if (firstInvalid) {
      const field = fieldRefs.current[firstInvalid];
      if (field) {
        // Safari ignores scroll-padding when focus() scrolls, so the label could end up under the sticky
        // header. Centre the field ourselves, then focus without a second scroll.
        field.scrollIntoView({ block: "center", behavior: "auto" });
        field.focus({ preventScroll: true });
      }
      return;
    }

    setStatus("sending");
    const attribution = readAttribution();
    try {
      const res = await fetch("/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          service,
          company: honeypotRef.current?.value ?? "",
          meta: {
            locale,
            page: window.location.href.slice(0, 500),
            referrer: attribution.referrer ?? (document.referrer.slice(0, 500) || undefined),
            landingPage: attribution.landingPage,
            utm_source: attribution.utm_source,
            utm_medium: attribution.utm_medium,
            utm_campaign: attribution.utm_campaign,
            utm_content: attribution.utm_content,
            utm_term: attribution.utm_term,
            gclid: attribution.gclid,
            fbclid: attribution.fbclid,
            timestamp: new Date().toISOString(),
          },
        }),
      });
      if (res.status === 429) {
        setStatus("rate");
        return;
      }
      if (!res.ok) throw new Error(`status ${res.status}`);
      track.lead({ service: service || "general", has_unit_type: values.unitType.trim() !== "", locale });
      setSentSnapshot({ name: values.name.trim(), unitType: values.unitType.trim(), service });
      setStatus("success");
    } catch {
      setStatus("failure");
    }
  }

  function reset() {
    setValues(EMPTY);
    setErrors({});
    setSubmitted(false);
    setSentSnapshot(null);
    setStatus("idle");
  }

  const handoffText = (snap: { name: string; unitType: string; service: ServiceSlug | "" } | null) => {
    const lines = [t("wa.intro")];
    if (snap?.name) lines.push(t("wa.name", { value: snap.name }));
    if (snap?.unitType) lines.push(t("wa.unit", { value: snap.unitType }));
    if (snap?.service) lines.push(t("wa.service", { value: serviceNames[snap.service] }));
    return lines.join("\n");
  };

  if (status === "success") {
    return (
      <div aria-live="polite" className="rounded-[var(--radius-card)] border border-border bg-surface p-6 md:p-8">
        <span className="success-pop flex size-12 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckIcon size={26} />
        </span>
        <h2 ref={successHeadingRef} tabIndex={-1} className="h3 mt-5 outline-none">
          {t("success.title")}
        </h2>
        <p className="muted mt-2">{t("success.text")}</p>
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <a
            href={whatsappHref(handoffText(sentSnapshot))}
            target="_blank"
            rel="noopener noreferrer"
            data-track-location="form-success"
            className="btn btn-primary w-full md:w-auto"
          >
            <WhatsAppIcon size={18} />
            {t("success.whatsapp")}
          </a>
          <button type="button" onClick={reset} className="btn btn-secondary w-full md:w-auto">
            {t("success.again")}
          </button>
        </div>
      </div>
    );
  }

  const errorCount = FIELD_ORDER.filter((f) => errors[f]).length;
  const inputBase =
    "block w-full min-h-12 rounded-[var(--radius-input)] border bg-surface px-4 py-3 text-base text-text placeholder:text-muted/70 transition-colors focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary scroll-mt-28";
  const borderFor = (f: LeadField) => (errors[f] ? "border-danger" : "border-input");

  const describedBy = (f: LeadField, hint?: boolean) =>
    [errors[f] ? id(`${f}-error`) : null, hint ? id(`${f}-hint`) : null].filter(Boolean).join(" ") || undefined;

  const renderError = (field: LeadField) =>
    errors[field] ? (
      <p id={id(`${field}-error`)} className="mt-2 flex items-start gap-1.5 text-[0.9375rem] font-semibold text-danger">
        <AlertIcon size={18} className="mt-0.5 shrink-0" />
        <span>{t(`errors.${errors[field]}`)}</span>
      </p>
    ) : null;

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5 md:p-8">
      <h2 className="h3">{t("title")}</h2>
      <p className="muted mt-1 text-[0.9375rem]">{t("requiredNote")}</p>

      {service ? (
        <div className="mt-5 inline-flex max-w-full items-center gap-1 rounded-full bg-bg-alt py-1 ps-4 pe-1 text-[0.9375rem] font-semibold text-text">
          <span className="truncate">{t("about", { service: serviceNames[service] })}</span>
          <button
            type="button"
            onClick={() => setServiceRemoved(true)}
            aria-label={t("removeService", { service: serviceNames[service] })}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted [@media(hover:hover)]:hover:text-text"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      ) : null}

      <div aria-live="assertive" className="sr-only">
        {submitted && errorCount > 0 ? t("errors.summary") : ""}
      </div>

      {status === "failure" || status === "rate" ? (
        <div role="alert" className="mt-5 rounded-[var(--radius-input)] border border-danger/40 bg-danger/5 p-4">
          <p className="flex items-start gap-2 font-semibold text-text">
            <AlertIcon size={20} className="mt-0.5 shrink-0 text-danger" />
            <span>{status === "rate" ? t("failure.tooMany") : `${t("failure.title")} ${t("failure.text")}`}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={whatsappHref(handoffText({ name: values.name.trim(), unitType: values.unitType.trim(), service }))}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="form-failure"
              className="btn btn-primary btn-sm"
            >
              <WhatsAppIcon size={16} />
              {tc("whatsapp")}
            </a>
            <a href={telHref} data-track-location="form-failure" className="btn btn-secondary btn-sm">
              <PhoneIcon size={16} />
              <span dir="ltr">{site.phone.display}</span>
            </a>
          </div>
        </div>
      ) : null}

      <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
        <div>
          <label htmlFor={id("name")} className="mb-2 block font-semibold">
            {t("name")}
          </label>
          <input
            ref={(el) => {
              fieldRefs.current.name = el;
            }}
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            placeholder={t("namePlaceholder")}
            value={values.name}
            onChange={(e) => onChange("name", e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            className={`${inputBase} ${borderFor("name")}`}
          />
          {renderError("name")}
        </div>

        <div>
          <label htmlFor={id("phone")} className="mb-2 block font-semibold">
            {t("phone")}
          </label>
          <input
            ref={(el) => {
              fieldRefs.current.phone = el;
            }}
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="auto"
            required
            maxLength={30}
            placeholder={t("phonePlaceholder")}
            value={values.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy("phone", true)}
            className={`${inputBase} ${borderFor("phone")}`}
          />
          <p id={id("phone-hint")} className="mt-2 text-[0.9375rem] text-muted">
            {t("phoneHint")}
          </p>
          {renderError("phone")}
        </div>

        <div>
          <label htmlFor={id("unitType")} className="mb-2 block font-semibold">
            {t("unitType")} <span className="font-normal text-muted">({t("optional")})</span>
          </label>
          <input
            ref={(el) => {
              fieldRefs.current.unitType = el;
            }}
            id={id("unitType")}
            name="unitType"
            type="text"
            autoComplete="off"
            maxLength={120}
            placeholder={t("unitTypePlaceholder")}
            value={values.unitType}
            onChange={(e) => onChange("unitType", e.target.value)}
            aria-invalid={errors.unitType ? true : undefined}
            aria-describedby={describedBy("unitType")}
            className={`${inputBase} ${borderFor("unitType")}`}
          />
          {renderError("unitType")}
        </div>

        <div>
          <label htmlFor={id("message")} className="mb-2 block font-semibold">
            {t("message")} <span className="font-normal text-muted">({t("optional")})</span>
          </label>
          <textarea
            ref={(el) => {
              fieldRefs.current.message = el;
            }}
            id={id("message")}
            name="message"
            rows={4}
            maxLength={MESSAGE_MAX + 200}
            placeholder={t("messagePlaceholder")}
            value={values.message}
            onChange={(e) => onChange("message", e.target.value)}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy("message", true)}
            className={`${inputBase} ${borderFor("message")} min-h-32 resize-y`}
          />
          <p id={id("message-hint")} className="mt-2 text-[0.9375rem] text-muted">
            {t("messageHint")}
          </p>
          {renderError("message")}
        </div>

        {/* Honeypot: hidden from people and assistive tech. */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor={id("company")}>{t("honeypot")}</label>
          <input ref={honeypotRef} id={id("company")} name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button type="submit" data-hide-fab disabled={status === "sending"} className="btn btn-primary w-full md:w-auto md:self-start">
          {status === "sending" ? t("sending") : t("submit")}
        </button>

        <p className="text-[0.9375rem] text-muted">
          {t.rich("privacy", {
            link: (chunks) => (
              <Link href="/privacy" className="text-link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </form>
    </div>
  );
}
