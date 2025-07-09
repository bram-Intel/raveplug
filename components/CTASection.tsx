"use client";

import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent } from "./ui/card";

export default function CTASection() {
  return (
    <section className="py-16 bg-neutral-500 border-t border-t-black">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-12">
            <h2
              className="text-3xl md:text-4xl font-black mb-6 leading-tight text-center"
              style={{
                background: `url('/rave.jpeg') center/cover`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "contrast(1.2) brightness(0.8)",
              }}
            >
              NEVER MISS YOUR FAVORITE EVENTS
            </h2>
          </div>

          <div className="mt-2">
            <NewsletterSection />
          </div>
        </div>
      </div>
    </section>
  );
}

function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);

    try {
      const response = await fetch("/api/email/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      if (response.ok) {
        alert("Thank you for subscribing!");
        setIsSubscribed(true);
      } else {
        const errorResult = await response.json();
        console.error("Failed to join email list:", errorResult);
      }
    } catch (e) {
      alert("Couldn't join email list. Try again");
      console.error(e);
      setIsSubscribed(false);
    } finally {
      setIsLoading(false);
      setEmail("");
    }
  };

  if (isSubscribed) {
    return (
      <section className=" px-4 py-2 border border-red-300 rounded-lg ">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-800 rounded-full mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to the Community! 🎉
            </h2>
            <p className="text-lg text-white mb-6">
              Thank you for subscribing! Check your email for a confirmation
              message and your first exclusive content.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="px-5 p-5 shadow-lg border-0 bg-neutral-600  backdrop-blur-sm">
        <CardContent className="p-0 space-y-8">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-white mb-2">
              Subscribe Now
            </h3>
            <p className="text-white">
              Join thousands of professionals who trust us for their weekly dose
              of insights.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12 text-base"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full h-12 text-base bg-gradient-to-r from-red-500 to-red-800 hover:from-red-700 hover:to-purple-red"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Subscribing...
                </div>
              ) : (
                <>
                  Subscribe for Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
