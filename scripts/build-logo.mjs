// Builds the website logo files from the owner's logo JPG (white background).
//   node scripts/build-logo.mjs
// Outputs:
//   public/images/logo-xo-{light,dark}.png      full size, transparent (OG images, source of the rest)
//   public/images/logo-xo-{light,dark}.webp     880 px wide (intro)
//   public/images/logo-xo-{light,dark}-sm.webp  240 px wide (header, menu)
//   public/images/logo-xo-white{.png,.webp,-sm.webp}  solid white mark (footer)
//   public/logo.png                             512×512 on white (JSON-LD logo)
//   src/app/apple-icon.png                      180×180 on white
//   src/app/icon.svg                            favicon; switches variant with the browser theme
// "light" = exact colors, for light backgrounds. "dark" = same shape and shading with the navy tones
// lifted to blue, for dark backgrounds.
// Re-run after replacing design-reference/images/logo-xo-original.jpg.
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const SRC = "design-reference/images/logo-xo-original.jpg";
const OUT = "public/images";
const PAD = 12; // px of transparent margin around the trimmed mark
const NOISE = 0.04; // alpha below this (JPEG noise on the white background) becomes fully transparent

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// 1. "Color to alpha" against white: alpha = 1 - min(r,g,b)/255, then un-premultiply the color.
const rgba = Buffer.alloc(W * H * 4);
let minX = W, minY = H, maxX = 0, maxY = 0;
for (let p = 0; p < W * H; p++) {
  const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
  let a = 1 - Math.min(r, g, b) / 255;
  a = a <= NOISE ? 0 : Math.min(1, (a - NOISE) / (1 - NOISE));
  const o = p * 4;
  if (a > 0) {
    const un = (c) => Math.max(0, Math.min(255, Math.round((c - 255 * (1 - a)) / a)));
    rgba[o] = un(r); rgba[o + 1] = un(g); rgba[o + 2] = un(b);
    rgba[o + 3] = Math.round(a * 255);
    if (a > 0.2) {
      const x = p % W, y = (p / W) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
}

const left = Math.max(0, minX - PAD), top = Math.max(0, minY - PAD);
const crop = { left, top, width: Math.min(W, maxX + PAD + 1) - left, height: Math.min(H, maxY + PAD + 1) - top };

// 2. Dark variant: keep the shading, but map dark navy up to a readable blue on #050B33.
//    t = brightness of the pixel (0 = darkest navy, 1 = brightest cyan) → blend from LIFT to the original color.
const LIFT = [56, 112, 255]; // ≈ #3870FF
const dark = Buffer.from(rgba);
for (let o = 0; o < dark.length; o += 4) {
  if (!dark[o + 3]) continue;
  const r = dark[o], g = dark[o + 1], b = dark[o + 2];
  const t = Math.min(1, Math.max(r, g, b) / 255 / 0.95);
  const k = 0.9 * (1 - t) ** 1.15; // dark tones move most; keep 10% of the navy for depth
  dark[o] = Math.round(r + (LIFT[0] - r) * k);
  dark[o + 1] = Math.round(g + (LIFT[1] - g) * k);
  dark[o + 2] = Math.round(b + (LIFT[2] - b) * k);
}

await mkdir(OUT, { recursive: true });
const write = (buf, name) =>
  sharp(buf, { raw: { width: W, height: H, channels: 4 } })
    .extract(crop)
    .png({ compressionLevel: 9, palette: false })
    .toFile(`${OUT}/${name}`);

const a = await write(rgba, "logo-xo-light.png");
await write(dark, "logo-xo-dark.png");

// 3. White variant: the same shape in solid white, for the navy footer.
const white = Buffer.from(rgba);
for (let o = 0; o < white.length; o += 4) {
  if (!white[o + 3]) continue;
  white[o] = white[o + 1] = white[o + 2] = 255;
}
await write(white, "logo-xo-white.png");

for (const v of ["light", "dark", "white"]) {
  const full = `${OUT}/logo-xo-${v}.png`;
  await sharp(full).resize({ width: 880 }).webp({ quality: 90, alphaQuality: 90 }).toFile(`${OUT}/logo-xo-${v}.webp`);
  await sharp(full).resize({ width: 240 }).webp({ quality: 90, alphaQuality: 90 }).toFile(`${OUT}/logo-xo-${v}-sm.webp`);
}

// Square versions on white, mark centred with a margin.
const square = async (size, margin, file) => {
  const mark = await sharp(`${OUT}/logo-xo-light.png`).resize({ width: size - margin * 2 }).toBuffer();
  const m = await sharp(mark).metadata();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#FFFFFF" } })
    .composite([{ input: mark, left: margin, top: Math.round((size - m.height) / 2) }])
    .png({ compressionLevel: 9 })
    .toFile(file);
};
await square(512, 48, "public/logo.png");
await square(180, 18, "src/app/apple-icon.png");

// Favicon: an SVG wrapping both variants as small PNGs; the browser's color scheme picks one.
const ICON = 64;
const b64 = async (v) =>
  (await sharp(`${OUT}/logo-xo-${v}.png`).resize({ width: ICON, height: ICON, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9 }).toBuffer()).toString("base64");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON} ${ICON}"><style>.d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:inline}}</style><image class="l" width="${ICON}" height="${ICON}" href="data:image/png;base64,${await b64("light")}"/><image class="d" width="${ICON}" height="${ICON}" href="data:image/png;base64,${await b64("dark")}"/></svg>`;
await writeFile("src/app/icon.svg", svg);

console.log(`logo ${a.width}x${a.height} (crop ${JSON.stringify(crop)}); crop offset for the intro mask: x=${crop.left} y=${crop.top}`);
