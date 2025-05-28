"use client";
import { Calendar, Ticket, User } from "lucide-react";
import SearchBar from "./SearchBar";

export default function HeroSection() {
  return (
    <section className="relative py-20 px-4 h-screen flex pt-40 flex-col justify-center items-center sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-secondary/20 to-primary/20 backdrop-blur-3xl"></div>
      <div className="relative max-w-7xl mx-auto text-center">
        <h1 className="text-4xl md:text-7xl font-bold mb-6">
          <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Find Your Next
          </span>{" "}
          <br className="sm:hidden" />
          <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
            Amazing Event
          </span>
        </h1>
        <p className="text-sm md:text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
          Discover concerts, festivals, sports, and experiences near you. Buy
          tickets safely and securely for unforgettable moments.
        </p>

        {/* Search Bar */}
        <SearchBar />

        <div className="flex flex-wrap mt-6 justify-center gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4 text-purple-600" />
            500K+ Happy Customers
          </span>
          <span className="flex items-center gap-1">
            <Ticket className="h-4 w-4 text-blue-600" />
            1M+ Tickets Sold
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-pink-600" />
            10K+ Events Monthly
          </span>
        </div>
      </div>
    </section>
  );
}
