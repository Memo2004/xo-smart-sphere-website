import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

// Search engines and AI crawlers are welcome everywhere except the lead endpoint.
const AI_AND_SEARCH_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/lead" },
      { userAgent: AI_AND_SEARCH_BOTS, allow: "/", disallow: "/lead" },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
