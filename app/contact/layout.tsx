import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - Get in Touch with Rave Plug",
  description:
    "Have questions about events, tickets, or organizing your own event? Contact the Rave Plug team. We're here to help you create unforgettable experiences.",
  keywords: [
    "contact Rave Plug",
    "customer support",
    "event organizer support",
    "help",
    "get in touch",
  ],
  openGraph: {
    title: "Contact Us - Rave Plug",
    description:
      "Have questions about events, tickets, or organizing your own event? Contact the Rave Plug team.",
    url: "/contact",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug - Contact Us",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us - Rave Plug",
    description: "Get in touch with the Rave Plug team for support and inquiries.",
    images: ["/logo.png"],
  },
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
