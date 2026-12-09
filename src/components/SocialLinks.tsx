import { site } from "@/config/site";
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon } from "./icons";

const ITEMS = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "tiktok", label: "TikTok", Icon: TikTokIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
] as const;

export function SocialLinks({ tone = "dark", newTabLabel }: { tone?: "dark" | "light"; newTabLabel: string }) {
  const ring = tone === "dark" ? "border-white/25 text-white [@media(hover:hover)]:hover:border-white" : "border-input text-text [@media(hover:hover)]:hover:border-primary [@media(hover:hover)]:hover:text-primary";
  return (
    <ul className="flex flex-wrap gap-2">
      {ITEMS.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={site.social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} ${newTabLabel}`}
            className={`inline-flex size-11 items-center justify-center rounded-full border transition-colors ${ring}`}
          >
            <Icon size={18} />
          </a>
        </li>
      ))}
    </ul>
  );
}
