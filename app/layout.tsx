import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Providers } from "@/components/providers/app-providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "WebVault — Your Internet, Organized",
    template: "%s · WebVault",
  },
  description: "Save, organize, and rediscover everything useful you find online.",
  keywords: [
    "bookmarks",
    "resource library",
    "save links",
    "collections",
    "web vault",
    "knowledge management",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "WebVault",
    title: "WebVault — Your Internet, Organized",
    description: "Save, organize, and rediscover everything useful you find online.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WebVault — Your Internet, Organized",
    description: "Save, organize, and rediscover everything useful you find online.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b10" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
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
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
