// Copies public/ and .next/static/ next to the standalone server,
// as described in the Next.js standalone output docs.
import { cpSync, existsSync } from "node:fs";

const standalone = ".next/standalone";
if (!existsSync(standalone)) {
  console.error("No .next/standalone folder. Is `output: \"standalone\"` set in next.config.ts?");
  process.exit(1);
}
cpSync("public", `${standalone}/public`, { recursive: true });
cpSync(".next/static", `${standalone}/.next/static`, { recursive: true });
console.log("Copied public/ and .next/static/ into .next/standalone/");
