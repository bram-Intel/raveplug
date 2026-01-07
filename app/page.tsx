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
