/**
 * Centralized SEO and metadata configuration
 */

export const siteConfig = {
  name: "Rave Plug",
  title: "Rave Plug - Nigeria's Premier Event Ticketing Platform",
  description:
    "Discover and book tickets to the hottest events in Nigeria. From concerts and festivals to parties and cultural events - buy and sell tickets securely with Rave Plug.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com",
  ogImage: "/logo.png",
  links: {
    twitter: "https://twitter.com/raveplug",
    // Add more social links as needed
  },
  keywords: [
    "event tickets Nigeria",
    "buy tickets online",
    "sell event tickets",
    "concerts Nigeria",
    "festivals",
    "parties",
    "Lagos events",
    "Abuja events",
    "Port Harcourt events",
    "ticket marketplace",
    "live events",
    "entertainment",
    "nightlife",
  ],
};

/**
 * Default Open Graph image configuration
 */
export const defaultOGImage = {
  url: "/logo.png",
  width: 2048,
  height: 2048,
  alt: "Rave Plug Logo",
  type: "image/png",
};

/**
 * Twitter card configuration
 */
export const twitterConfig = {
  card: "summary_large_image" as const,
  site: "@raveplug",
  creator: "@raveplug",
};
