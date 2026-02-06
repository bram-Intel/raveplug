import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import Header from "@/components/Header";
import { ClerkProvider } from "@clerk/nextjs";
import SyncUserWithConvex from "@/components/SyncUserWithConvex";
import { Toaster } from "@/components/ui/toaster";
import { SiteFooter } from "@/components/Footer";
import NextTopLoader from "nextjs-toploader";
import { OrganizationStructuredData } from "@/components/OrganizationStructuredData";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com",
  ),
  title: {
    default: "Rave Plug - Nigeria's Premier Event Ticketing Platform",
    template: "%s | Rave Plug",
  },
  description:
    "Discover and book tickets to the hottest events in Nigeria. From concerts and festivals to parties and cultural events - buy and sell tickets securely with Rave Plug.",
  keywords: [
    "event tickets Nigeria",
    "buy tickets online",
    "sell event tickets",
    "concerts Nigeria",
    "festivals",
    "parties",
    "Lagos events",
    "Abuja events",
    "Port Harcourt events",
    "ticket marketplace",
    "live events",
    "entertainment",
    "nightlife",
  ],
  authors: [{ name: "Rave Plug" }],
  creator: "Rave Plug",
  publisher: "Rave Plug",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: "Rave Plug",
    title: "Rave Plug - Nigeria's Premier Event Ticketing Platform",
    description:
      "Discover and book tickets to the hottest events in Nigeria. From concerts and festivals to parties and cultural events - buy and sell tickets securely with Rave Plug.",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug Logo",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rave Plug - Nigeria's Premier Event Ticketing Platform",
    description:
      "Discover and book tickets to the hottest events in Nigeria. From concerts and festivals to parties and cultural events.",
    images: ["/logo.png"],
    creator: "@raveplug",
    site: "@raveplug",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      {
        url: "/logo.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/logo.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: [
      {
        url: "/logo.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: "verification_token", // Add your Google Search Console verification token
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <OrganizationStructuredData />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black`}
      >
        <ClerkProvider>
          <ConvexClientProvider>
            <Header />
            <SyncUserWithConvex />
            <NextTopLoader showSpinner={false} />
            {children}
            <SiteFooter />

            <Toaster />
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
