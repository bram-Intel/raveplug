"use client";

import {
  SignInButton,
  SignOutButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import SearchBar from "./SearchBar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu, Ticket } from "lucide-react";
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
      className={`fixed top-0 left-0 right-0 z-50 p-4 transition-all duration-300 ${
        isScrolled
          ? "bg-white shadow-md py-3"
          : "bg-transparent text-white   py-5"
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Ticket className="h-8 w-8 text-black" />
            <span
              className={`ml-2 text-xl font-bold text-black ${isScrolled ? "" : "text-primary-600"}`}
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
                className="text-sm font-medium  hover:text-primary-600 transition-colors "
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

            <div className="btn btn-primary">
              <SignedOut>
              <div className="bg-[#DAA06D] px-4 py-2 rounded-md hover:bg-[#DAA06D]/80 hover:cursor-pointer">
                <SignInButton />
              </div>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          </div>
          {/* Mobile Menu */}
          <div className="flex justify-between items-center lg:hidden gap-3">
            <SignedIn>
              <Sheet>
                <SheetTrigger
                  className={`lg:hidden bg-white ${isScrolled ? "" : "bg-white/0 text-black"}`}
                >
                  <Menu className="w-6 h-6 " />
                </SheetTrigger>
                <SheetContent className="space-y-6" side="left">
                  <SheetHeader>
                    <SheetTitle>You only live once!</SheetTitle>
                  </SheetHeader>
                  <div className="space-y-56">
                    <nav className="flex flex-col space-y-3">
                      {links.map((link, idx) => (
                        <SheetTrigger key={idx} asChild>
                          <Link
                            href={link.href}
                            className="text-base bg-muted p-4 font-medium text-gray-700 rounded-lg hover:text-primary-600 transition-colors "
                          >
                            {link.name}
                          </Link>
                        </SheetTrigger>
                      ))}
                    </nav>
                    <div className="text-base bg-muted rounded-lg p-4 font-medium bg-red-100 hover:text-primary-600 transition-colors ">
                      <SignedIn>
                        <SignOutButton />
                      </SignedIn>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </SignedIn>
            <div className="mb-4">
              <SignedOut>
                <div className={` rounded-md px-4 py-1 ${isScrolled && "border border-purple-300"}`}>
                  <SignInButton />
                </div>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          </div>
        </div>
        <div className="lg:hidden">
          <SearchBar />
        </div>
      </div>
    </header>
  );
}

export default Header;
