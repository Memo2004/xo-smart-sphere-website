// Shared Open Graph image (1200×630) rendered with next/og: brand colors, page title, logo.
import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO_BOX } from "@/components/logo-paths";

/** Dark-background variant of the owner's logo, inlined as a data URL (OG images are rendered at build time). */
async function logoDataUrl(): Promise<string> {
  const png = await readFile(join(process.cwd(), "public/images/logo-xo-dark.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}

export const OG_SIZE = { width: 1200, height: 630 };

async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  // Fetch only the glyphs we need from Google Fonts at build time. Falls back to the default font if offline.
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype|woff2?)'\)/)?.[1];
    if (!src) return null;
    return await (await fetch(src)).arrayBuffer();
  } catch {
    return null;
  }
}

/**
 * next/og (satori) shapes Arabic letters but lays words out left-to-right.
 * Reverse the word order so an RTL line reads correctly; drop the trailing full stop (it would land on the wrong side).
 */
function visualOrder(text: string, rtl?: boolean): string {
  if (!rtl) return text;
  return text.replace(/[.。]$/, "").split(/\s+/).reverse().join(" ");
}

export async function renderOg({ title: rawTitle, eyebrow: rawEyebrow, rtl }: { title: string; eyebrow?: string; rtl?: boolean }) {
  const title = visualOrder(rawTitle, rtl);
  const eyebrow = rawEyebrow ? visualOrder(rawEyebrow, rtl) : undefined;
  const family = rtl ? "IBM Plex Sans Arabic" : "Space Grotesk";
  const text = `${title}${eyebrow ?? ""}${site.name}${site.domain}`;
  const [font, logo] = await Promise.all([loadFont(family, 700, text), logoDataUrl()]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#050B33",
          color: "#EAF1FF",
          fontFamily: font ? "OG" : undefined,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img> */}
          <img src={logo} width={130} height={Math.round((130 * LOGO_BOX.height) / LOGO_BOX.width)} alt="" />
          <div style={{ fontSize: 40, fontWeight: 700 }}>{site.name}</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            alignItems: rtl ? "flex-end" : "flex-start",
            textAlign: rtl ? "right" : "left",
          }}
        >
          {eyebrow ? <div style={{ fontSize: 30, color: "#19C3F5" }}>{eyebrow}</div> : null}
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.15, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#A9B8E3" }}>{site.domain}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font ? [{ name: "OG", data: font, weight: 700, style: "normal" }] : undefined,
    },
  );
}
