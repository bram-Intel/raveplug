import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse Events - Find Your Next Experience",
  description:
    "Explore upcoming concerts, festivals, parties, and cultural events across Nigeria. Filter by category, date, and location to find the perfect event for you.",
  keywords: [
    "upcoming events Nigeria",
    "concerts",
    "festivals",
    "parties",
    "cultural events",
    "live music",
    "entertainment events",
    "event calendar",
  ],
  openGraph: {
    title: "Browse Events - Rave Plug",
    description:
      "Explore upcoming concerts, festivals, parties, and cultural events across Nigeria. Find the perfect event for you.",
    url: "/events",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug - Browse Events",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse Events - Rave Plug",
    description: "Explore upcoming concerts, festivals, parties, and cultural events across Nigeria.",
    images: ["/logo.png"],
  },
  alternates: {
    canonical: "/events",
  },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
