import { Metadata } from "next";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import { siteConfig } from "@/lib/metadata";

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

    const eventUrl = `${siteConfig.url}/events/${event._id}`;

    // Get actual storage URL for the event image
    let imageUrl = `${siteConfig.url}${siteConfig.ogImage}`; // Default fallback
    
    if (event.imageStorageId) {
      try {
        const storageUrl = await fetchQuery(api.storage.getUrl, {
          storageId: event.imageStorageId as Id<"_storage">,
        });
        if (storageUrl) {
          imageUrl = storageUrl;
        }
      } catch (error) {
        console.error("Error fetching storage URL for metadata:", error);
      }
    }

    const title = `${event.name} | Rave Plug`;
    const description = event.description.length > 160
      ? `${event.description.substring(0, 157)}...`
      : event.description;

    return {
      title,
      description,
      keywords: [
        event.name,
        event.category || "Events",
        event.venue?.city || "Nigeria",
        event.venue?.state || "",
        "event tickets",
        "buy tickets Nigeria",
        "Rave Plug",
        "nightlife",
        "concerts",
      ],
      openGraph: {
        type: "article", // Changed to article for better event representation
        url: eventUrl,
        title,
        description,
        siteName: siteConfig.name,
        locale: "en_NG",
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: `${event.name} - Event Image`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
        creator: siteConfig.links.twitter.split("/").pop() || "@raveplug",
        site: siteConfig.links.twitter.split("/").pop() || "@raveplug",
      },
      alternates: {
        canonical: eventUrl,
      },
      other: {
        "event:start_time": new Date(event.eventDate).toISOString(),
        "event:location": `${event.venue?.name || ""}, ${event.venue?.city || ""}, ${event.venue?.state || ""}`,
      },
    };
  } catch (error) {
    console.error("Error generating event metadata:", error);
    return {
      title: "Event Details | Rave Plug",
      description: "Discover and book tickets to the hottest events in Nigeria on Rave Plug.",
    };
  }
}

export default function EventLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
