import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "motion/react";
import { getSiteMetadataBaseUrl } from "@/lib/site-url";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nikita Novelty — Handcrafted Organizers, Gift Boxes & Ethnic Pouches",
    template: "%s | Nikita Novelty",
  },
  description:
    "Discover handcrafted saree covers, men's shirt covers, blouse covers, pooja bags, batuas, potli bags, elephant printed bags, designer bags, watch boxes, jewellery boxes, gift boxes, and pouches.",
  metadataBase: new URL(getSiteMetadataBaseUrl()),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-champagne-soft selection:text-ink">
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </body>
    </html>
  );
}
