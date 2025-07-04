import Link from "next/link";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Bookmark } from "lucide-react";

export default function CTASection() {
  return (
    <section className="py-16 bg-[#EADDCA] border-t border-t-black">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-12">
            <h2
              className="text-3xl md:text-4xl font-black mb-6 leading-tight text-center"
              style={{
                background: `url('/bg.png') center/cover`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "contrast(1.2) brightness(0.8)",
              }}
            >
              NEVER MISS YOUR FAVORITE EVENTS
            </h2>
          </div>

          <div className=""></div>
          <p className="text-black text-lg mb-8">
            Sign up for personalized event recommendations and get notified when
            your favorite artists or teams are coming to town.
          </p>
          <div>
            <SignedOut>
              <div className="px-6 py-2 rounded-md bg-[#DAA06D]">
                <SignInButton />
              </div>
            </SignedOut>
            <SignedIn>
              <Link
                href="/events"
                className=" inline-flex bg-[#DAA06D]  items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-secondary/90 py-3 px-8 rounded-lg text-base font-medium"
              >
                <Bookmark className="h-4 w-4 mr-1" />
                View Events
              </Link>
            </SignedIn>
          </div>
        </div>
      </div>
    </section>
  );
}
