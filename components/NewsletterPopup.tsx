"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Mail } from "lucide-react";

export default function NewsletterPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkPopup = () => {
      const lastShown = localStorage.getItem("newsletter_popup_last_shown");
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;

      if (!lastShown || now - parseInt(lastShown) > oneDay) {
        // Add a small delay so it doesn't pop up immediately on load
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 3000);
        return () => clearTimeout(timer);
      }
    };

    checkPopup();
  }, []);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      localStorage.setItem("newsletter_popup_last_shown", Date.now().toString());
    }
  };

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
        handleOpenChange(false);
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
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-black border-red-900/50 text-white">
        <DialogHeader>
          <div className="mx-auto bg-red-500/10 p-3 rounded-full mb-4 w-fit">
            <Mail className="h-6 w-6 text-red-500" />
          </div>
          <DialogTitle className="text-2xl text-center font-bold">
            Join the Rave
          </DialogTitle>
          <DialogDescription className="text-center text-gray-400">
            Get exclusive access to presales, new events, and underground parties
            delivered to your inbox.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <Input
            placeholder="Enter your email"
            className="bg-gray-900/50 h-12 text-base border-gray-700 text-white placeholder-gray-400"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 text-base bg-gradient-to-r from-red-500 to-red-800 hover:from-red-700 hover:to-purple-red hover:bg-red-700 transition-all"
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
        <p className="text-xs text-center text-gray-500 mt-2">
          We respect your inbox. No spam, just vibes.
        </p>
      </DialogContent>
    </Dialog>
  );
}
