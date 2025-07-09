"use client";
import { Calendar, Ticket, User } from "lucide-react";
import SearchBar from "./SearchBar";
import rave from "@/images/rave.jpeg";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="relative py-20 px-4 h-screen flex pt-40 flex-col justify-center items-center sm:px-6 lg:px-8 overflow-hidden">
      <Image
        alt="Rave"
        src={rave}
        quality={100}
        fill
        sizes="100vw"
        style={{
          objectFit: "cover",
        }}
      />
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
        <p className="text-sm md:text-xl text-white mb-8 max-w-3xl mx-auto">
          Discover concerts, festivals, sports, and experiences near you. Buy
          tickets safely and securely for unforgettable moments.
        </p>

        {/* Search Bar */}
        <SearchBar />

        <div className="flex flex-wrap mt-6 justify-center gap-4 text-sm text-white">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4 text-white" />
            100+ Happy Customers
          </span>
          <span className="flex items-center gap-1">
            <Ticket className="h-4 w-4 text-white" />
            500+ Tickets Sold
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-white" />
            15+ Events Monthly
          </span>
        </div>
      </div>
    </section>
  );
}
