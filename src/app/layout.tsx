// The real root layout (<html>, <body>) is app/[locale]/layout.tsx, so that lang and dir follow the locale.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
