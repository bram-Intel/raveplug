import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us - Nigeria's Leading Event Ticketing Platform",
  description:
    "Learn about Rave Plug's mission to revolutionize event ticketing in Nigeria. Discover our story, meet our team, and see how we're making events more accessible.",
  keywords: [
    "about Rave Plug",
    "event ticketing Nigeria",
    "our team",
    "company story",
    "event platform",
  ],
  openGraph: {
    title: "About Rave Plug - Nigeria's Leading Event Ticketing Platform",
    description:
      "Learn about our mission to revolutionize event ticketing in Nigeria. Discover our story and how we're making events more accessible.",
    url: "/about",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug - About Us",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Rave Plug",
    description: "Learn about Nigeria's leading event ticketing platform and our mission.",
    images: ["/logo.png"],
  },
  alternates: {
    canonical: "/about",
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
