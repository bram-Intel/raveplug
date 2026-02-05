import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Services - Event Management & Ticketing Solutions",
  description:
    "Explore Rave Plug's comprehensive event management services. From ticketing solutions to event promotion and analytics - we help you create successful events.",
  keywords: [
    "event management services",
    "ticketing solutions",
    "event promotion",
    "event analytics",
    "organize events Nigeria",
  ],
  openGraph: {
    title: "Our Services - Rave Plug",
    description:
      "Explore comprehensive event management services. From ticketing solutions to event promotion and analytics.",
    url: "/services",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug - Our Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Services - Rave Plug",
    description: "Comprehensive event management and ticketing solutions for organizers.",
    images: ["/logo.png"],
  },
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
