import { business, services, towns, work } from "@/lib/content"
import { absoluteUrl, siteOrigin } from "@/lib/site-url"
import { buildHousePainterJsonLd } from "@/lib/structured-data"

export const SITE_NAME = "UZCASA"
export const SEO_TITLE = "UZCASA Painting & Home Repairs | Watertown & Greater Boston"
export const SEO_DESCRIPTION =
  "Licensed, insured painting crew in Watertown, MA. Interior and exterior painting, drywall repair, pressure washing and home maintenance across Greater Boston. Free written estimates: (617) 571-1114."

const exterior = work[0]

export const socialImage = {
  url: absoluteUrl(exterior.src),
  width: exterior.width,
  height: exterior.height,
  alt: exterior.alt,
}

export const housePainterJsonLd = buildHousePainterJsonLd({
  id: absoluteUrl("/#business"),
  name: business.name,
  legalName: business.legalName,
  url: absoluteUrl("/"),
  description: SEO_DESCRIPTION,
  telephone: "+1-617-571-1114",
  email: business.email,
  image: absoluteUrl(exterior.src),
  logo: absoluteUrl("/brand/logo.png"),
  locality: business.city,
  region: business.region,
  areaServed: towns,
  sameAs: [business.social.instagram, business.social.facebook, business.social.tiktok],
  services: services.map((s) => ({ name: s.name, description: s.summary })),
})

export { absoluteUrl, siteOrigin }
