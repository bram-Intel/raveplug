"use client";

import StatsSection from "@/components/StatsSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Target, Heart, Zap, Award, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <div className="min-h-screen bg-foreground">
      <section className="relative py-20 px-4 text-white md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-4 rounded-lg">About Our Company</div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            We&apos;re building the future of{" "}
            <span className="text-[#EADDCA]  ">Events</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Founded in 2025, we&apos;re a passionate team dedicated to creating
            solutions that make a difference. Our mission is to empower event
            planners and make the process of attending events seamless.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-neutral-700  ">
                Get in Touch
              </Button>
            </Link>
            <Link href="/events">
              <Button size="lg" className="bg-red-900 hover:bg-red-700">
                View Events
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />

      {/* Mission & Vision */}
      <section className="py-20 px-4 md:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Mission & Vision
            </h2>
            <p className="text-xl text-white max-w-2xl mx-auto">
              We believe in the power of Rave!!!
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <Card className="p-8 bg-black text-white border-red-300">
              <div className="flex items-center mb-4">
                <Target className="h-8 w-8 text-primary mr-3" />
                <h3 className="text-2xl font-semibold">Our Mission</h3>
              </div>
              <p className="text-white leading-relaxed">
                To make discovering and accessing unforgettable events across
                Nigeria seamless, affordable, and exciting — by connecting
                vibrant communities to entertainment, culture, and experiences
                through technology.
              </p>
            </Card>

            <Card className="p-8 bg-black text-white border-red-300">
              <div className="flex items-center mb-4">
                <Globe className="h-8 w-8 text-primary mr-3" />
                <h3 className="text-2xl font-semibold">Our Vision</h3>
              </div>
              <p className="text-white leading-relaxed">
                To be Nigeria’s most trusted and loved events marketplace —
                where anyone, anywhere can find their next amazing experience
                with just a few taps.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 md:px-6 lg:px-8 bg-black text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl text-red-700 md:text-4xl font-bold mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-muted-foreground">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Community First</h3>
              <p className="">
                We’re building for the people. Every rave, concert, or meetup is
                about networking.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">
                Trust & Transparency
              </h3>
              <p className="">
                From secure payments to real-time availability, trust is the
                backbone of every ticket we issue.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Accessibility</h3>
              <p className="">
                Events should be within reach for everyone — we work to make
                discovery and purchase easy and inclusive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 md:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-muted-foreground">
              The talented people behind our success
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center text-white p-6 bg-neutral-800 border-none">
              <Image
                src="/kc.jpg"
                alt="Kacee"
                width={120}
                height={120}
                className="rounded-md mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2 text-red-700">
                Iduma Kelechi Steve
              </h3>
              <p className="mb-3 text-red-400">CEO & Founder</p>
              <p className="text-sm ">
                Visionary leader with 5+ years of experience in the
                entertainment industry.
              </p>
            </Card>

            <Card className="text-center text-white p-6 bg-neutral-800 border-none">
              <Image
                src="/placeholder.svg?height=120&width=120"
                alt="Zich"
                width={120}
                height={120}
                className="rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2 text-red-700">
                Chita Ezichi Kenechi
              </h3>
              <p className="mb-3 text-red-400">COO</p>
              <p className="text-sm ">
                An industry expert with years of experience when it comes to
                managing companies.
              </p>
            </Card>

            <Card className="text-center text-white p-6 bg-neutral-800 border-none">
              <Image
                src="/placeholder.svg?height=120&width=120"
                alt="Gampyal"
                width={120}
                height={120}
                className="rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2 text-red-700">
                Gampyal Shagaya
              </h3>
              <p className="mb-3 text-red-400">Head of Design</p>
              <p className="text-sm ">
                Creative director focused on user experience and bringing
                beautiful designs to life.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
    </div>
  );
}
