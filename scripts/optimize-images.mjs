// Copies the photos from design-reference/images into public/images,
// resized (max 2000px wide) and re-compressed. File names stay the same.
// Run again whenever the owner swaps a photo: `pnpm images`.
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = "design-reference/images";
const OUT = "public/images";
const SKIP = new Set(["logo-xo-original.jpg"]); // the logo is an SVG in the app

mkdirSync(OUT, { recursive: true });

for (const file of readdirSync(SRC)) {
  if (!/\.(jpe?g|png|webp)$/i.test(file) || SKIP.has(file)) continue;
  const name = file.replace(/\.(png|webp|jpeg)$/i, ".jpg");
  const info = await sharp(path.join(SRC, file))
    .rotate()
    .resize({ width: 2000, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(path.join(OUT, name));
  console.log(`${name.padEnd(34)} ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}
