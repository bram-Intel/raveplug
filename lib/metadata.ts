/**
 * Centralized SEO and metadata configuration
 */

export const siteConfig = {
  name: "Rave Plug",
  title: "Rave Plug - Nigeria's No. 1 Event Ticketing Platform",
  description:
    "Discover, book, and experience the best events in Nigeria. From concerts and festivals to exclusive parties and cultural shows. Buy and sell tickets securely on Rave Plug - your ultimate event companion.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com",
  ogImage: "/logo.png",
  links: {
    twitter: "https://twitter.com/raveplug",
    instagram: "https://instagram.com/raveplug",
    facebook: "https://facebook.com/raveplug",
  },
  keywords: [
    "event tickets Nigeria",
    "buy concert tickets Lagos",
    "sell event tickets Nigeria",
    "Nigeria nightlife",
    "Lagos parties",
    "Abuja events",
    "Port Harcourt concerts",
    "ticket marketplace Nigeria",
    "Rave Plug",
    "African music festivals",
    "show tickets Nigeria",
    "entertainment hub Nigeria",
    "secure ticketing platform",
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
