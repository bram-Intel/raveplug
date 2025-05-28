"use client";

import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import SearchBar from "./SearchBar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { MapPin, Menu, Ticket } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  { name: "All Events", href: "/events" },
  { name: "My Tickets", href: "/tickets" },
  { name: "Sell", href: "/seller" },
];

function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 p-4 transition-all duration-300 ${isScrolled
          ? "bg-white shadow-md py-3"
          : "bg-transparent text-gray-900 py-5"
        }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Ticket className="h-8 w-8 text-black" />
            <span
              className={`ml-2 text-xl font-bold text-gray-900 ${isScrolled ? "" : "text-primary-600"}`}
            >
              RavePlug
            </span>
          </Link>
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {links.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors "
              >
                {link.name}
              </Link>
            ))}
          </nav>
          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-10">
            <div className="relative">
              <SearchBar />
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700">New York</span>
            </div>

            <div className="btn btn-primary">
              <SignedOut>
                <SignInButton />
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          </div>
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger
              className={`lg:hidden mt-4 bg-white p-4 ${isScrolled ? "" : "bg-white/0 text-black"}`}
            >
              <Menu className="w-6 h-6 " />
            </SheetTrigger>
            <SheetContent className="space-y-6" side="left">
              <SheetHeader>
                <SheetTitle>You only live once!</SheetTitle>
              </SheetHeader>
              <div className="space-y-6">
                <nav className="flex flex-col space-y-3">
                  {links.map((link, idx) => (
                    <Link
                      key={idx}
                      href={link.href}
                      className="text-base font-medium text-gray-700 hover:text-primary-600 transition-colors "
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">New York</span>
                  </div>
                  <div className="">
                    <SignedOut>
                      <SignInButton />
                    </SignedOut>
                    <SignedIn>
                      <UserButton />
                    </SignedIn>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="lg:hidden">
          <SearchBar />
        </div>
      </div>
    </header>
  );
}

export default Header;
