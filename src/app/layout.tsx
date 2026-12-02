import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Rubik, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  variable: "--font-rubik",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bhavrik.in";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#090d16",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bhavrik (भाव-rik) | Walk-In Market Price & Stock Reality Check",
    template: "%s | Bhavrik",
  },
  description:
    "Check freshness-weighted walk-in prices, 18% GST vs. verbal cash rates, and live stock availability across Nehru Place, Lamington Road, and SP Road.",
  keywords: [
    "Bhavrik",
    "Nehru Place price list",
    "Lamington Road PC rates",
    "SP Road computer price",
    "walk in electronics price check",
    "GST hidden charge check",
  ],
  authors: [{ name: "Bhavrik" }],
  alternates: {
    canonical: "/",
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Bhavrik | Ground-Truth Mandi Rates & Walk-In Stock Check",
    description:
      "Freshness-weighted local shop quotes, GST invoice verification, and counter checklists for physical electronics markets.",
    url: siteUrl,
    siteName: "Bhavrik",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bhavrik | Walk-In Market Price & Stock Check",
    description: "Real ground prices and GST reality checks for Nehru Place, Lamington Road, and SP Road.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Bhavrik",
    alternateName: "भाव-rik",
    url: siteUrl,
    applicationCategory: "ShoppingApplication",
    operatingSystem: "Web",
    description:
      "Freshness-weighted local market price corridors, stock availability signals, and counter checklists for walk-in hardware buyers.",
    areaServed: ["New Delhi", "Mumbai", "Bengaluru"],
  };

  return (
    <html lang="en" className="dark">
      <body
        className={`${nunito.variable} ${rubik.variable} ${jetbrains.variable} antialiased bg-[#090d16] text-slate-100 min-h-screen selection:bg-emerald-500/30 selection:text-emerald-200`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
