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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#090d16",
};

export const metadata: Metadata = {
  title: "Bhavrik (भाव-rik) | Local Price & Availability Reality Check",
  description:
    "Real-time walk-in market quotes, freshness-weighted price corridors, and counter defense checklists for physical electronics markets in Delhi, Mumbai, and Bengaluru.",
  keywords: [
    "Bhavrik",
    "Nehru Place price list",
    "Lamington Road PC rates",
    "SP Road computer price",
    "walk in electronics price check",
    "GST hidden charge check",
  ],
  authors: [{ name: "Bhavrik Team" }],
  openGraph: {
    title: "Bhavrik | Asli Mandi Rate & Walk-in Price Check",
    description: "Verified ground prices and stock status for physical tech shoppers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${nunito.variable} ${rubik.variable} ${jetbrains.variable} antialiased bg-[#090d16] text-slate-100 min-h-screen selection:bg-emerald-500/30 selection:text-emerald-200`}
      >
        {children}
      </body>
    </html>
  );
}
