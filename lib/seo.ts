import { contact, homeHero, homeServices } from "@/lib/content"
import { absoluteUrl, siteOrigin } from "@/lib/site-url"
import { buildHousePainterJsonLd } from "@/lib/structured-data"

export const SITE_NAME = "UZCASA"
export const SEO_TITLE = "UZCASA | Residential Painting & Home Maintenance"
export const SEO_DESCRIPTION =
  "UZCASA provides residential painting, drywall repair, pressure washing, decorative tile painting, and home maintenance with careful preparation and clear communication."

export const socialImage = {
  url: absoluteUrl(homeHero.image.src),
  width: homeHero.image.width,
  height: homeHero.image.height,
  alt: homeHero.image.alt,
}

const structuredServices = [
  homeServices.featured,
  ...homeServices.supporting,
  homeServices.additional,
].map((service) => ({
  name: service.title,
  description: service.description,
}))

export const housePainterJsonLd = buildHousePainterJsonLd({
  id: absoluteUrl("/#business"),
  name: SITE_NAME,
  url: absoluteUrl("/"),
  description: SEO_DESCRIPTION,
  telephone: contact.phoneHref.replace("tel:", ""),
  email: contact.email,
  image: socialImage.url,
  sameAs: [contact.instagram, contact.facebook, contact.tiktok],
  services: structuredServices,
})

export { absoluteUrl, siteOrigin }
