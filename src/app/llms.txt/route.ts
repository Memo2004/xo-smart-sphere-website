// /llms.txt: short Markdown summary for AI assistants and crawlers. Built from site config + messages,
// with absolute URLs from NEXT_PUBLIC_SITE_URL.
import { formatStat, site } from "@/config/site";
import { serviceGroups, servicesInGroup } from "@/data/services";
import { localeUrl } from "@/lib/seo";
import ar from "../../../messages/ar.json";
import en from "../../../messages/en.json";

export const dynamic = "force-static";

export function GET() {
  const enItems = en.services.items;
  const arItems = ar.services.items;

  const servicesEn = serviceGroups
    .map((group) => {
      const lines = servicesInGroup(group).map(
        (s) => `- [${enItems[s.slug].name}](${localeUrl("en", `/services/${s.slug}`)}): ${enItems[s.slug].summary}`,
      );
      return `### ${en.groups[group]}\n${lines.join("\n")}`;
    })
    .join("\n\n");

  const servicesAr = servicesInGroup("comfort")
    .concat(servicesInGroup("entertainment"), servicesInGroup("security"))
    .map((s) => `- [${arItems[s.slug].name} (${enItems[s.slug].name})](${localeUrl("ar", `/services/${s.slug}`)})`)
    .join("\n");

  const body = `# ${site.name}

> ${en.home.hero.summary}

${site.name} stands for "${site.fullName}". Tagline: ${site.tagline}

## Company facts

- Serves: homes, villas, offices and shops across Egypt
- Does: supply, installation, user training and ongoing support of smart home and building systems
- Process: 1. Consultation, 2. Design, 3. Installation and support
- Proof points: ${site.stats.map((s) => `${formatStat(s.value)} ${en.home.stats[s.key].toLowerCase()}`).join(", ")}
- Address: ${site.address.en}
- Phone and WhatsApp: ${site.phone.display}
- Email: ${site.email}
- Prices: not published; quoted after a consultation

## Services

${servicesEn}

## Pages

- [Home](${localeUrl("en", "")})
- [About us](${localeUrl("en", "/about")})
- [Services](${localeUrl("en", "/services")})
- [Contact us and book a consultation](${localeUrl("en", "/contact")})
- [Privacy notice](${localeUrl("en", "/privacy")})

## Social

- Facebook: ${site.social.facebook}
- Instagram: ${site.social.instagram}
- TikTok: ${site.social.tiktok}
- LinkedIn: ${site.social.linkedin}

## العربية

${ar.home.hero.summary}

العنوان: ${site.address.ar}
الهاتف وواتساب: ${site.phone.display}
البريد الإلكتروني: ${site.email}

### الخدمات

${servicesAr}

- [الصفحة الرئيسية](${localeUrl("ar", "")})
- [من نحن](${localeUrl("ar", "/about")})
- [تواصل معنا](${localeUrl("ar", "/contact")})
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
