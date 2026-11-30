import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import AppProviders from "@/components/AppProviders";
import Navbar from "@/components/Navbar";
import SiteChrome from "@/components/SiteChrome";
import { site } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mangalmurticab.com").replace(/\/$/, "")
  ),
  title: {
    default: "Mangalmurti Tours & Travels - Cabs from Kolhapur",
    template: "%s | Mangalmurti Tours & Travels",
  },
  description:
    "Mangalmurti Tours & Travels, Kolhapur. Call and WhatsApp +91 78753 81736. Innova, Fortuner, Urbania, Tempo Traveller, bus, and luxury cars. Daily Kolhapur to Pune and Kolhapur to Mumbai.",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
    shortcut: "/favicon.png",
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${notoDevanagari.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-navy">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: site.name,
              url: site.url,
              telephone: "+917875381736",
              email: site.email,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Kolhapur",
                addressLocality: "Kolhapur",
                addressRegion: "Maharashtra",
                postalCode: "416007",
                addressCountry: "IN",
              },
            }),
          }}
        />
        <AppProviders>
          <Navbar />
          <main className="flex-1">
            <SiteChrome>{children}</SiteChrome>
          </main>
        </AppProviders>
      </body>
    </html>
  );
}
