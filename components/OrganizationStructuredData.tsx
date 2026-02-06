export function OrganizationStructuredData() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Rave Plug",
    alternateName: "Rave Plug Nigeria",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com",
    logo: `${process.env.NEXT_PUBLIC_APP_URL || "https://raveplugng.com"}/logo.png`,
    description:
      "Nigeria's premier event ticketing platform for concerts, festivals, parties, and cultural events.",
    foundingDate: "2024",
    areaServed: {
      "@type": "Country",
      name: "Nigeria",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      availableLanguage: ["English"],
    },
    sameAs: [
      "https://twitter.com/raveplug",
      // Add other social media links as they become available
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
