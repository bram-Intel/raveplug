import Link from "next/link";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Bookmark } from "lucide-react";

export default function CTASection() {
  return (
    <section className="py-16 bg-primary">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Never Miss Your Favorite Events
          </h2>
          <div className=""></div>
          <p className="text-primary-foreground text-lg mb-8">
            Sign up for personalized event recommendations and get notified when
            your favorite artists or teams are coming to town.
          </p>
          <div>
            <div className="btn btn-primary">
            <SignedOut>
              <SignInButton />
            </SignedOut>
            </div>
            <SignedIn>
              <Link
                href="/events"
                className=" inline-flex bg-secondary items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-secondary/90 py-3 px-8 rounded-lg text-base font-medium"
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
