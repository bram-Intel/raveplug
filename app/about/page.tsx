"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Target, Heart, Zap, Award, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <div className="mt-40 md:mt-24 min-h-screen bg-background">
      <section className="relative py-20 px-4 md:px-6 lg:px-8">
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
              <Button size="lg" className="bg-[#EADDCA]  ">Get in Touch</Button>
            </Link>
            <Link href="/events">
              <Button variant="outline" size="lg">
                View Events
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 md:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                500+
              </div>
              <div className="text-muted-foreground">Events Hosted</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                1000+
              </div>
              <div className="text-muted-foreground">Tickets Sold</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                5
              </div>
              <div className="text-muted-foreground">Team Members</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                5
              </div>
              <div className="text-muted-foreground">Years Experience</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-4 md:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Mission & Vision
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We believe in the power of Rave!!!
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <Card className="p-8">
              <div className="flex items-center mb-4">
                <Target className="h-8 w-8 text-primary mr-3" />
                <h3 className="text-2xl font-semibold">Our Mission</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                To make discovering and accessing unforgettable events across
                Nigeria seamless, affordable, and exciting — by connecting
                vibrant communities to entertainment, culture, and experiences
                through technology.
              </p>
            </Card>

            <Card className="p-8">
              <div className="flex items-center mb-4">
                <Globe className="h-8 w-8 text-primary mr-3" />
                <h3 className="text-2xl font-semibold">Our Vision</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                To be Nigeria’s most trusted and loved events marketplace —
                where anyone, anywhere can find their next amazing experience
                with just a few taps.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 md:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-muted-foreground">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Community First</h3>
              <p className="text-muted-foreground">
                We’re building for the people. Every rave, concert, or meetup is
                about networking.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">
                Trust & Transparency
              </h3>
              <p className="text-muted-foreground">
                From secure payments to real-time availability, trust is the
                backbone of every ticket we issue.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Accessibility</h3>
              <p className="text-muted-foreground">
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
            <Card className="text-center p-6">
              <Image
                src="/placeholder.svg?height=120&width=120"
                alt="Kacee"
                width={120}
                height={120}
                className="rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2">Iduma Kelechi Steve</h3>
              <p className="text-primary mb-3">CEO & Founder</p>
              <p className="text-sm text-muted-foreground">
                Visionary leader with 5+ years of experience in the entertainment industry.
              </p>
            </Card>

            <Card className="text-center p-6">
              <Image
                src="/placeholder.svg?height=120&width=120"
                alt="Zich"
                width={120}
                height={120}
                className="rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2">Chita Ezichi Kenechi</h3>
              <p className="text-primary mb-3">COO</p>
              <p className="text-sm text-muted-foreground">
                An industry expert with years of experience when it comes to managing companies.
              </p>
            </Card>

            <Card className="text-center p-6">
              <Image
                src="/placeholder.svg?height=120&width=120"
                alt="Gampyal"
                width={120}
                height={120}
                className="rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold mb-2">Gampyal Shagaya</h3>
              <p className="text-primary mb-3">Head of Design</p>
              <p className="text-sm text-muted-foreground">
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
