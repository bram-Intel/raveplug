import { Doc } from "@/convex/_generated/dataModel";

interface EventStructuredDataProps {
  event: Doc<"events">;
  imageUrl?: string | null;
  lowestPrice?: number;
}

export function EventStructuredData({
  event,
  imageUrl,
  lowestPrice,
}: EventStructuredDataProps) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    description: event.description,
    startDate: new Date(event.eventDate).toISOString(),
    endDate: new Date(event.eventDate).toISOString(),
    eventStatus: event.is_cancelled
      ? "https://schema.org/EventCancelled"
      : event.eventDate < Date.now()
        ? "https://schema.org/EventScheduled"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.venue.address,
        addressLocality: event.venue.city,
        addressRegion: event.venue.state,
        postalCode: event.venue.zipCode,
        addressCountry: "NG",
      },
    },
    image: imageUrl || "/logo.png",
    organizer: {
      "@type": "Organization",
      name: "Rave Plug",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com",
    },
    offers: lowestPrice
      ? {
          "@type": "Offer",
          url: `${process.env.NEXT_PUBLIC_APP_URL}/events/${event._id}`,
          price: lowestPrice,
          priceCurrency: "NGN",
          availability:
            event.eventDate < Date.now()
              ? "https://schema.org/SoldOut"
              : "https://schema.org/InStock",
          validFrom: new Date().toISOString(),
        }
      : undefined,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
