"use client";

import { Star } from "lucide-react";
import { Card, CardContent } from "./ui/card";

export default function Reviews() {
  return (
    <section className="py-16 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">What Ravers Say</h2>
          <p className="text-gray-400">Real experiences from our community</p>
        </div>

        <div className="relative">
          <div className="flex gap-6 animate-scroll">
            {[
              {
                name: "Alex M.",
                text: "Found the most incredible events through Rave Plug!",
                rating: 5,
                location: "Abuja",
              },
              {
                name: "Favour B.",
                text: "The events here are amazing!",
                rating: 5,
                location: "Lagos",
              },
              {
                name: "DJ Mike",
                text: "Perfect platform for promoting my events. Great reach!",
                rating: 5,
                location: "Abuja",
              },
              {
                name: "Kelechi R.",
                text: "Never miss a good event thanks to their notifications!",
                rating: 5,
                location: "Port-Harcourt",
              },
              {
                name: "Idumas V.",
                text: "Best ticket prices and exclusive access to VIP events!",
                rating: 5,
                location: "Enugu",
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="min-w-[300px] bg-neutral-900 border-red-800 hover:border-red-500 transition-colors"
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 text-yellow-500 fill-current"
                      />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4">
                    &quot;{testimonial.text}&quot;
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">
                        {testimonial.name}
                      </p>
                      <p className="text-sm text-gray-400">
                        {testimonial.location}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
