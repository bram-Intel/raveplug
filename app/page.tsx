import Browse from "@/components/BrowseSection";
import CTASection from "@/components/CTASection";
import FeaturedEvents from "@/components/FeaturedEvents";
import HeroSection from "@/components/Hero";
import NewsletterPopup from "@/components/NewsletterPopup";
import OtherServices from "@/components/OtherServices";
import Reviews from "@/components/Reviews";
import StatsSection from "@/components/StatsSection";
import UpcomingEvents from "@/components/UpcomingEvents";
import VideoSection from "@/components/VideoSection";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home - Discover Amazing Events in Nigeria",
  description:
    "Browse and book tickets to concerts, festivals, parties, and cultural events across Nigeria. Join thousands experiencing the best entertainment with Rave Plug.",
  openGraph: {
    title: "Rave Plug - Discover Amazing Events in Nigeria",
    description:
      "Browse and book tickets to concerts, festivals, parties, and cultural events across Nigeria. Join thousands experiencing the best entertainment.",
    url: "/",
    images: [
      {
        url: "/logo.png",
        width: 2048,
        height: 2048,
        alt: "Rave Plug Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rave Plug - Discover Amazing Events in Nigeria",
    description: "Browse and book tickets to concerts, festivals, parties, and cultural events across Nigeria.",
    images: ["/logo.png"],
  },
};

export default function Home() {
  return (
    <main className="bg-black text-white">
      <NewsletterPopup />
      <HeroSection />
      <Browse />
      <FeaturedEvents />
      <VideoSection />
      <UpcomingEvents />
      <OtherServices />
      <Reviews />
      <StatsSection />
      <CTASection />
    </main>
  );
}
