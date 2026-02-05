import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Events - Find Exactly What You're Looking For",
  description:
    "Search for events by name, category, location, or date. Discover concerts, festivals, parties, and more across Nigeria with Rave Plug's powerful search.",
  keywords: [
    "search events",
    "find events Nigeria",
    "event search",
    "concert search",
    "festival finder",
  ],
  openGraph: {
    title: "Search Events - Rave Plug",
    description:
      "Search for events by name, category, location, or date. Discover concerts, festivals, parties, and more across Nigeria.",
    url: "/search",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug - Search Events",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Search Events - Rave Plug",
    description: "Search for events across Nigeria - concerts, festivals, parties, and more.",
    images: ["/logo.png"],
  },
  alternates: {
    canonical: "/search",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
