import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { site, siteUrl } from "@/config/site";
import { services } from "@/data/services";
import { dirOf, isLocale, locales } from "@/i18n/routing";
import { fontClassName } from "@/lib/fonts";
import { organizationJsonLd } from "@/lib/jsonld";
import { Analytics } from "@/components/Analytics";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { INTRO_HEAD_SCRIPT, Intro } from "@/components/Intro";
import { JsonLd } from "@/components/JsonLd";
import { Tracker } from "@/components/Tracker";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  const gsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
  const bing = process.env.NEXT_PUBLIC_BING_VERIFICATION;

  return {
    metadataBase: new URL(siteUrl()),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: t("siteDescription"),
    applicationName: site.name,
    formatDetection: { telephone: false, email: false, address: false },
    verification: {
      google: gsc || undefined,
      other: bing ? { "msvalidate.01": bing } : undefined,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
  colorScheme: "light",
};

// Client components only get the messages they use.
const CLIENT_NAMESPACES = ["common", "nav", "whatsapp", "form"] as const;

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));
  const t = await getTranslations("common");
  const tIntro = await getTranslations("intro");
  const tMeta = await getTranslations("meta");
  const tServices = await getTranslations("services.items");

  return (
    <html lang={locale} dir={dirOf(locale)} className={fontClassName(locale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_HEAD_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <div className="intro-cover" aria-hidden="true" />
        <a
          href="#main"
          className="sr-only-focusable fixed start-3 top-3 z-[120] rounded-full bg-primary-bg px-5 py-3 font-semibold text-white"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <WhatsAppFab />
          <Intro skipLabel={tIntro("skip")} tagline={locale === "ar" ? tIntro("tagline") : undefined} />
          <Tracker />
        </NextIntlClientProvider>
        <Analytics />
        <JsonLd
          data={organizationJsonLd(locale, {
            description: tMeta("siteDescription"),
            services: services.map((s) => tServices(`${s.slug}.name`)),
          })}
        />
      </body>
    </html>
  );
}
