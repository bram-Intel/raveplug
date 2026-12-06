import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource/unbounded/700.css";
import "@fontsource/unbounded/900.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "./globals.css";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import Header from "@/components/Header";
import { ClerkProvider } from "@clerk/nextjs";
import SyncUserWithConvex from "@/components/SyncUserWithConvex";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { SiteFooter } from "@/components/Footer";
import NextTopLoader from "nextjs-toploader";
import { OrganizationStructuredData } from "@/components/OrganizationStructuredData";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import { siteConfig } from "@/lib/metadata";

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
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: "%s | Rave Plug",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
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
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "Rave Plug - Nigeria's No. 1 Event Ticketing Platform",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: siteConfig.links.twitter.split("/").pop() || "@raveplug",
    site: siteConfig.links.twitter.split("/").pop() || "@raveplug",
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
    google: "verification_token",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <OrganizationStructuredData />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#050508] text-[#F8F8FC] font-sans`}
      >
        <ClerkProvider>
          <ConvexClientProvider>
            <SmoothScrollProvider>
              <Header />
              <SyncUserWithConvex />
              <NextTopLoader color="#FF0A3C" showSpinner={false} />
              {children}
              <SiteFooter />
              <Toaster />
              <SonnerToaster theme="dark" richColors position="bottom-right" />
            </SmoothScrollProvider>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
