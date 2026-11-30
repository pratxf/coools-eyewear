import type { Metadata } from "next";
import { entranceBootstrap } from "./store-entrance";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://coools.vercel.app"),
  title: "Coools Eyewear",
  description: "Explore four sunglasses styles in the Coools collection.",
  openGraph: {
    title: "Coools Eyewear",
    description: "Explore four sunglasses styles in the Coools collection.",
    images: ["/images/hero.webp"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: entranceBootstrap }} />
        <link rel="preload" href="/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/cormorant-garamond-italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
