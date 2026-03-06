import type { Metadata, Viewport } from "next";
import "./globals.css";
import { brand } from "@/lib/brand";

const title = `${brand.nameFull} - Anonymous GBV & Abuse Reporting`;
const description = brand.description;
const url = brand.url;

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: title,
    template: `%s | ${brand.nameFull}`,
  },
  description,
  applicationName: brand.nameFull,
  keywords: [
    "GBV Cameroon",
    "gender-based violence",
    "anonymous reporting",
    "sexual assault support",
    "child abuse report",
    "human trafficking Cameroon",
    "domestic violence",
    "Voix Sûre",
    "safevoice",
    "Cameroon NGOs",
    "crisis helpline",
  ],
  authors: [{ name: brand.nameFull, url }],
  creator: brand.nameFull,
  publisher: brand.nameFull,
  openGraph: {
    type: "website",
    url,
    title,
    description,
    siteName: brand.nameFull,
    locale: "en_CM",
    alternateLocale: ["fr_CM"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@safevoice",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: url,
  },
  category: "health",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: brand.colors.primary,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <a
          href="#main-content"
          className="fixed top-4 left-4 z-[100] bg-[var(--accent)] text-white px-4 py-2 rounded-lg font-medium text-sm opacity-0 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent)] transition-opacity"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
