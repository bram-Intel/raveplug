"use client";

import { ArrowRight, Headphones } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export default function CTASection() {
  const [email, setEmail] = useState("");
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
      } else {
        const errorResult = await response.json();
        console.error("Failed to join email list:", errorResult);
      }
    } catch (e) {
      alert("Couldn't join email list. Try again");
      console.error(e);
    } finally {
      setIsLoading(false);
      setEmail("");
    }
  };
  return (
    <section className="py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-red-900/20 via-black to-red-900/20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-20 h-20 bg-red-500/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-red-500/5 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-red-500/10 rounded-full animate-pulse delay-500"></div>
      </div>

      <div className="relative container mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <Headphones className="h-16 w-16 text-red-500 mx-auto mb-6 animate-bounce" />
          <h2 className="text-4xl font-bold mb-4">Never Miss a Beat</h2>
          <p className="text-gray-300 mb-8">
            Get exclusive access to presales, new events, and underground
            parties delivered to your inbox
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Enter your email"
              className="bg-gray-900/50 h-12 text-base border-gray-700 text-white placeholder-gray-400 flex-1"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-red-600 w-full h-12 text-base bg-gradient-to-r from-red-500 to-red-800 hover:from-red-700 hover:to-purple-red hover:bg-red-700 hover:scale-105 transition-transform"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Subscribing...
                </div>
              ) : (
                <>
                  Join the List
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          <p className="text-sm text-gray-400 mt-4">
            Join 1,000+ ravers getting exclusive updates
          </p>
        </div>
      </div>
    </section>
  );
}
