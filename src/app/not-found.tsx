// Fallback for paths outside a locale (rare: the proxy adds a locale prefix to almost everything).
import Link from "next/link";
import "./globals.css";

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body className="flex min-h-svh items-center justify-center p-6 font-sans">
        <main className="max-w-md text-center">
          <h1 className="h2">Page not found</h1>
          <p className="mt-3 muted">The page you’re looking for doesn’t exist or has moved.</p>
          <Link href="/en" className="btn btn-primary mt-6">
            Go to the home page
          </Link>
        </main>
      </body>
    </html>
  );
}
