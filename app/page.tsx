import Browse from "@/components/BrowseSection";
import CTASection from "@/components/CTASection";
import FeaturedEvents from "@/components/FeaturedEvents";
import HeroSection from "@/components/Hero";
import OtherServices from "@/components/OtherServices";
import UpcomingEvents from "@/components/UpcomingEvents";
import VideoSection from "@/components/VideoSection";

export default function Home() {
  return (
    <main className="bg-black text-white">
      <HeroSection />
      <Browse />
      <FeaturedEvents />
      <VideoSection />
      <UpcomingEvents />
      <OtherServices />
      <CTASection />
    </main>
  );
}
