import type { ServiceId } from "@/lib/quote/types"

export const business = {
  name: "UZCASA",
  legalName: "UZCASA Painting & Maintenance Service LLC",
  tagline: "Painting & Home Maintenance",
  phoneDisplay: "(617) 571-1114",
  phoneHref: "tel:+16175711114",
  smsHref: "sms:+16175711114",
  email: "uzcasa8@gmail.com",
  city: "Watertown",
  region: "MA",
  area: "Greater Boston",
  credentials: ["Licensed in Massachusetts (HIC)", "Fully insured"],
  // Owner confirmed the HIC registration; the number itself has not been supplied yet.
  hicNumber: null as string | null,
  social: {
    instagram: "https://www.instagram.com/uzcasa8/",
    facebook: "https://www.facebook.com/uzcasa8",
    tiktok: "https://www.tiktok.com/@uzcasa",
  },
  // Owner confirmed Google reviews exist; the profile URL has not been supplied yet.
  // The reviews link stays hidden until it is.
  googleReviews: null as string | null,
} as const

export const towns = [
  "Watertown",
  "Newton",
  "Belmont",
  "Waltham",
  "Cambridge",
  "Arlington",
  "Brookline",
  "Lexington",
  "Somerville",
  "Brighton",
] as const

export type Service = {
  id: ServiceId
  name: string
  short: string
  summary: string
  includes: readonly string[]
}

export const services: readonly Service[] = [
  {
    id: "interior-painting",
    name: "Interior painting",
    short: "Interior",
    summary: "Walls, ceilings, trim, doors and cabinets, with crisp lines and even coats.",
    includes: ["Furniture and floors covered", "Holes and cracks patched first", "Primer where it is needed", "Even finish coats, cut in by hand"],
  },
  {
    id: "exterior-painting",
    name: "Exterior painting",
    short: "Exterior",
    summary: "Siding, trim, doors and shutters prepared and painted to last New England weather.",
    includes: ["Scraping and sanding loose paint", "Caulking and minor wood repair", "Primer on bare wood", "Finish coats on siding and trim"],
  },
  {
    id: "drywall-repair",
    name: "Drywall repair",
    short: "Drywall",
    summary: "Holes, cracks, water stains and dents repaired and blended so the patch disappears.",
    includes: ["Patching and taping", "Feathered joint compound", "Sanded smooth", "Primed and painted to match"],
  },
  {
    id: "pressure-washing",
    name: "Pressure washing",
    short: "Washing",
    summary: "Siding, patios, walkways and driveways cleaned with professional equipment.",
    includes: ["Siding and trim", "Decks and patios", "Walkways and steps", "Driveways"],
  },
  {
    id: "decorative-tile-painting",
    name: "Decorative & tile painting",
    short: "Decorative",
    summary: "Custom-painted tile and decorative details for kitchens, baths and accent walls.",
    includes: ["Backsplash and tile refresh", "Accent walls", "Patterns and details", "Durable topcoat"],
  },
  {
    id: "home-maintenance",
    name: "Home maintenance",
    short: "Upkeep",
    summary: "Touch-ups, seasonal upkeep and small repairs, so one call keeps the house in shape.",
    includes: ["Touch-ups between repaints", "Caulking and weatherproofing", "Trim and staining", "Small repairs"],
  },
] as const

export const process = [
  { title: "Call or send photos", body: "Tell us what needs doing. Photos or a short video help us price it right." },
  { title: "Free written estimate", body: "We look at the job and give you a clear written price before any work begins." },
  { title: "We prepare and paint", body: "Floors and furniture covered, surfaces repaired and primed, then the finish coats." },
  { title: "Walk-through together", body: "We walk the finished job with you and leave every room clean before we call it done." },
] as const

export const promises = [
  { title: "Proper prep", body: "Patching, sanding and primer where it is needed. Paint lasts as long as the prep under it." },
  { title: "Clean lines", body: "Trim, ceilings and corners cut in by hand." },
  { title: "Clean house", body: "Floors and furniture covered. Rooms left tidy at the end of every day." },
  { title: "Straight answers", body: "Clear schedules, a written price, and a crew you can reach." },
] as const

export type WorkPhoto = {
  src: string
  width: number
  height: number
  alt: string
  title: string
  note: string
  scope: string
  service: ServiceId
}

export const work: readonly WorkPhoto[] = [
  {
    src: "/images/work/exterior-repaint.jpg",
    width: 2400,
    height: 1350,
    alt: "Aerial view of a white two-story house with a gray roof and two garage doors, freshly painted by UZCASA",
    title: "Full exterior repaint",
    note: "White siding and trim carried all the way up to the roofline, with the garage doors and entry door finished to match.",
    scope: "Siding, trim, window casings and garage doors",
    service: "exterior-painting",
  },
  {
    src: "/images/work/bedroom-bay-window.jpg",
    width: 640,
    height: 853,
    alt: "Bedroom with a patterned accent wall, wide pine floors and a bay window, finished by UZCASA",
    title: "Bedroom with a bay window",
    note: "Crisp white trim around the bay window and radiator, set against a patterned accent wall.",
    scope: "Walls, trim and the bay window",
    service: "interior-painting",
  },
  {
    src: "/images/work/bedroom-botanical-wall.jpg",
    width: 640,
    height: 853,
    alt: "Bedroom with a botanical accent wall, white closet doors and oak floors, finished by UZCASA",
    title: "Bedroom with a botanical wall",
    note: "White closet doors and trim set against a botanical accent wall.",
    scope: "Walls, trim and closet doors",
    service: "interior-painting",
  },
] as const

export const crewPhotos = {
  hero: {
    src: "/images/crew/painter-rolling-wall.jpg",
    width: 1400,
    height: 1120,
    alt: "UZCASA painter in the yellow and gray uniform rolling white paint on a living room wall",
  },
  portrait: {
    src: "/images/crew/painter-portrait.jpg",
    width: 1200,
    height: 2150,
    alt: "UZCASA painter in a yellow and gray uniform and cap holding a paint roller on a job site",
  },
  backOfShirt: {
    src: "/images/crew/shirt-back-free-estimate.jpg",
    width: 1000,
    height: 1500,
    alt: "A UZCASA painter rolling a wall; the back of his yellow uniform shirt reads FREE ESTIMATE +1 617-571-1114",
  },
  team: {
    src: "/images/crew/crew-on-site.jpg",
    width: 2400,
    height: 1350,
    alt: "Two UZCASA crew members in yellow vests standing in a driveway beside their vehicles",
  },
} as const
