export type StructuredService = Readonly<{
  name: string
  description: string
}>

export type HousePainterInput = Readonly<{
  id: string
  name: string
  url: string
  description: string
  telephone: string
  email: string
  image: string
  sameAs: readonly string[]
  services: readonly StructuredService[]
}>

export function buildHousePainterJsonLd(input: HousePainterInput) {
  return {
    "@context": "https://schema.org",
    "@type": "HousePainter",
    "@id": input.id,
    name: input.name,
    url: input.url,
    description: input.description,
    telephone: input.telephone,
    email: input.email,
    image: input.image,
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
