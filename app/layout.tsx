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
      <body>{children}</body>
    </html>
  );
}
