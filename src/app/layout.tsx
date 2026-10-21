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
  title: "Ombak Serene — Beachfront Resort & Chalet, Terengganu | Resor Tepi Pantai",
  description:
    "A family-run beachfront retreat on Pantai Penarik, Terengganu. Five handcrafted chalets, a sea-edge infinity pool, ocean spa, turtle hatchery and 360° virtual tours. Book direct for the best rate. / Resor tepi pantai di Terengganu — tempah terus untuk kadar terbaik.",
  keywords: [
    "beach resort Terengganu",
    "chalet pantai",
    "Pantai Penarik",
    "resort tepi laut Malaysia",
    "honeymoon Terengganu",
    "family beach lodge",
    "resor tepi pantai",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f5ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1620" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Restore saved layout personality before first paint so reloading with a
  // non-default layout never flashes the default. Runs before hydration; the
  // <html> element carries suppressHydrationWarning.
  const layoutInit = `
try {
  var l = localStorage.getItem("rs-layout");
  if (l === "grand" || l === "modern" || l === "cozy") {
    document.documentElement.dataset.layout = l;
  }
} catch (e) {}
`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-layout="modern"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${nunito.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: layoutInit }} />
      </head>
      <body className="antialiased bg-background text-foreground min-h-screen flex flex-col">
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
