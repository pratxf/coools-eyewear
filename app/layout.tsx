import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cools-eyewear.sparsekite2.chatgpt.site"),
  title: "Coools | Out of the ordinary",
  description: "Sculptural sunglasses for long days and late light. Explore the first Coools collection.",
  openGraph: {
    title: "Coools | Out of the ordinary",
    description: "Sculptural sunglasses for long days and late light.",
    images: ["/images/hero.webp"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/cormorant-garamond-semibold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/instrument-serif-italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
