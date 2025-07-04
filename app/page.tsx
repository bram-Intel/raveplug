import CTASection from "@/components/CTASection";
import { EventCarousel } from "@/components/EventCarousel";
import FeaturedEvents from "@/components/FeaturedEvents";
import HeroSection from "@/components/Hero";
import OtherServices from "@/components/OtherServices";
import PopularEvents from "@/components/PopularEvents";

export default function Home() {
  return (
    <main className="">
      <HeroSection />
      <FeaturedEvents />
      <EventCarousel />
      <PopularEvents />
      <OtherServices />
      <CTASection />
    </main>
  );
}
