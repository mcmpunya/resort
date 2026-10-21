import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display, Nunito } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/resort/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-display-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const nunito = Nunito({
  variable: "--font-cozy",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rimba Serene — Resort & Chalet | Resor & Chalet",
  description:
    "A family-run rainforest retreat in Malaysia. Five handcrafted chalets, canopy pools, river spas and 360° virtual tours. Book direct for the best rate. / Peranginan rimba di Malaysia — tempah terus untuk kadar terbaik.",
  keywords: [
    "resort Malaysia",
    "rainforest chalet",
    "chalet Hulu Langat",
    "resor rimba",
    "romantic getaway Malaysia",
    "family lodge",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ec" },
    { media: "(prefers-color-scheme: dark)", color: "#101a13" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-layout="modern">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${nunito.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
