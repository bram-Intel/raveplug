import { Doc } from "@/convex/_generated/dataModel";
import { siteConfig } from "@/lib/metadata";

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
  const finalImageUrl = imageUrl || `${siteConfig.url}${siteConfig.ogImage}`;
  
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
    image: finalImageUrl,
    organizer: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    offers: lowestPrice
      ? {
          "@type": "Offer",
          url: `${siteConfig.url}/events/${event._id}`,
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
