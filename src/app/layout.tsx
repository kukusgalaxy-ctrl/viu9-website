import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VIU 9 — Designer Eyewear at Wholesale Prices",
    template: "%s | VIU 9",
  },
  description:
    "Factory-to-face eyewear from a generational optical wholesaler. Shop eyeglasses, polarized sunglasses, screen glasses, spare parts, weekly limited drops, repair by post, and B2B trade wholesale.",
  keywords: [
    "VIU 9",
    "eyeglasses India",
    "wholesale optical",
    "spectacle nose pads",
    "spectacle repair",
    "designer frames under 1299",
    "B2B eyewear wholesale",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="min-h-screen flex flex-col bg-surface text-ink pb-16 lg:pb-0">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <BottomNav />
        <WhatsAppFab />
      </body>
    </html>
  );
}
