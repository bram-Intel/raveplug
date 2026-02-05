import { Metadata } from "next";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import { format } from "date-fns";

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const event = await fetchQuery(api.events.getById, {
      eventId: id as Id<"events">,
    });

    if (!event) {
      return {
        title: "Event Not Found",
        description: "The event you're looking for could not be found.",
      };
    }

    const formattedDate = format(new Date(event.eventDate), "EEEE, MMMM d, yyyy");
    const eventUrl = `/events/${event._id}`;

    // Get image URL - since we can't use useStorageUrl hook here, we'll use the event image if available
    // For now, we'll use the logo as fallback and optimize this later with a proper storage URL getter
    const imageUrl = "/logo.png"; // Fallback to logo

    const title = `${event.name} - ${formattedDate}`;
    const description = event.description.length > 160
      ? `${event.description.substring(0, 157)}...`
      : event.description;

    return {
      title,
      description,
      keywords: [
        event.name,
        event.category,
        event.venue.city,
        event.venue.state,
        "event tickets",
        "buy tickets",
        "Nigeria events",
      ],
      openGraph: {
        type: "website",
        url: eventUrl,
        title,
        description,
        siteName: "Rave Plug",
        locale: "en_NG",
        images: [
          {
            url: imageUrl,
            width: 2048,
            height: 2048,
            alt: `${event.name} - Event Image`,
            type: "image/png",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
        creator: "@raveplug",
        site: "@raveplug",
      },
      alternates: {
        canonical: eventUrl,
      },
      other: {
        "event:start_time": new Date(event.eventDate).toISOString(),
        "event:location": `${event.venue.name}, ${event.venue.city}, ${event.venue.state}`,
      },
    };
  } catch (error) {
    console.error("Error generating event metadata:", error);
    return {
      title: "Event Details",
      description: "View event details and purchase tickets on Rave Plug",
    };
  }
}

export default function EventLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
