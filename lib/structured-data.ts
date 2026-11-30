export type StructuredService = Readonly<{
  name: string
  description: string
}>

export type HousePainterInput = Readonly<{
  id: string
  name: string
  legalName: string
  url: string
  description: string
  telephone: string
  email: string
  image?: string
  logo?: string
  locality: string
  region: string
  areaServed: readonly string[]
  sameAs: readonly string[]
  services: readonly StructuredService[]
}>

export function buildHousePainterJsonLd(input: HousePainterInput) {
  return {
    "@context": "https://schema.org",
    "@type": "HousePainter",
    "@id": input.id,
    name: input.name,
    legalName: input.legalName,
    url: input.url,
    description: input.description,
    telephone: input.telephone,
    email: input.email,
    ...(input.image ? { image: input.image } : {}),
    ...(input.logo ? { logo: input.logo } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: input.locality,
      addressRegion: input.region,
      addressCountry: "US",
    },
    areaServed: input.areaServed.map((name) => ({ "@type": "City", name: `${name}, ${input.region}` })),
    sameAs: [...input.sameAs],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Painting and home maintenance services",
      itemListElement: input.services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.name,
          description: service.description,
        },
      })),
    },
  }
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}
