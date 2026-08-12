import { homeHero } from "@/lib/content"
import { absoluteUrl, siteOrigin } from "@/lib/site-url"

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

export { absoluteUrl, siteOrigin }
