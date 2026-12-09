import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip: the lead endpoint (POST /lead must not be redirected to /en/lead),
  // Next internals, and any path with a file extension (robots.txt, sitemap.xml, llms.txt, images).
  matcher: ["/((?!lead(?:/|$)|_next|_vercel|.*\\..*).*)"],
};
