import {
  Paintbrush,
  Grid2x2,
  Hammer,
  Droplets,
  Wrench,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

export type Service = {
  title: string
  description: string
  icon: LucideIcon
}

export const services: Service[] = [
  {
    title: "Interior & Exterior Painting",
    description:
      "Flawless, durable finishes for every room and facade. Premium paints, crisp lines, zero mess left behind.",
    icon: Paintbrush,
  },
  {
    title: "Design Tile Painting",
    description:
      "Hand-painted decorative tiles and accent walls that turn kitchens and baths into statement pieces.",
    icon: Grid2x2,
  },
  {
    title: "Drywall Repair",
    description:
      "Cracks, holes, and water damage patched and blended seamlessly so walls look brand new.",
    icon: Hammer,
  },
  {
    title: "Pressure Washing",
    description:
      "Driveways, siding, patios, and decks restored to like-new with professional-grade equipment.",
    icon: Droplets,
  },
  {
    title: "Home Maintenance",
    description:
      "Ongoing upkeep, touch-ups, and seasonal care to keep your property looking its best year-round.",
    icon: Wrench,
  },
  {
    title: "And More",
    description:
      "Caulking, trim work, deck staining, and custom projects. If it makes your home better, we do it.",
    icon: Sparkles,
  },
]

export type HomeServicesContent = {
  featured: Service
  supporting: [Service, Service, Service, Service]
  additional: Service
}

export const homeServices: HomeServicesContent = {
  featured: {
    title: "Interior & Exterior Painting",
    description:
      "Crisp, durable finishes for rooms, trim, siding, and complete exteriors.",
    icon: Paintbrush,
  },
  supporting: [
    {
      title: "Decorative / Tile Painting",
      description:
        "Custom-painted tile and decorative details for kitchens, baths, and accent spaces.",
      icon: Grid2x2,
    },
    {
      title: "Drywall Repair",
      description:
        "Holes, cracks, and damaged surfaces repaired and blended for a smooth finish.",
      icon: Hammer,
    },
    {
      title: "Pressure Washing",
      description:
        "Siding, patios, walkways, and driveways cleaned with professional equipment.",
      icon: Droplets,
    },
    {
      title: "Home Maintenance",
      description:
        "Reliable touch-ups, seasonal upkeep, and practical repairs that keep your home cared for.",
      icon: Wrench,
    },
  ],
  additional: {
    title: "Other Home Improvement Services",
    description:
      "Have something else in mind? Ask about trim work, caulking, staining, minor repairs, and custom maintenance.",
    icon: Sparkles,
  },
}

export type HomeHeroContent = {
  eyebrow: string
  title: string
  description: string
  image: {
    src: string
    alt: string
    width: number
    height: number
  }
  trustSignals: string[]
}

// Replace this representative image with verified UZCASA staff photography when available.
export const homeHero: HomeHeroContent = {
  eyebrow: "Painting & Home Maintenance",
  title: "Painting, repairs, and home care, done right.",
  description:
    "Careful preparation, clear communication, and quality work for every room, exterior, and repair.",
  image: {
    src: "/hero/hero-painter-at-work.webp",
    alt: "Professional painter applying a fresh coat in a carefully prepared living room",
    width: 1200,
    height: 960,
  },
  trustSignals: ["Reliable Service", "Quality Work", "Free Estimates"],
}

export type Project = {
  title: string
  category: string
  before: string
  after: string
  blurb: string
}

export const projects: Project[] = [
  {
    title: "Craftsman Exterior Refresh",
    category: "Exterior Painting",
    before: "/portfolio/exterior-before.png",
    after: "/portfolio/exterior-after.png",
    blurb: "Peeling, sun-faded siding transformed into a crisp, modern facade in two colors.",
  },
  {
    title: "Living Room Restoration",
    category: "Drywall + Interior",
    before: "/portfolio/interior-before.png",
    after: "/portfolio/interior-after.png",
    blurb: "Water-stained, cracked walls repaired and repainted for a warm, flawless finish.",
  },
  {
    title: "Driveway & Patio Reclaim",
    category: "Pressure Washing",
    before: "/portfolio/driveway-before.png",
    after: "/portfolio/driveway-after.png",
    blurb: "Years of grime, moss, and mold blasted away to reveal pristine concrete.",
  },
]

export type ProofOfWorkFeature = {
  title: string
  category: string
  description: string
  before: string
  after: string
  alt: string
}

export type ProofOfWorkHighlight = {
  title: string
  category: string
  src: string
  alt: string
  aspect: "landscape" | "square"
}

// Replace this placeholder imagery and project copy with verified UZCASA work before launch.
export const proofOfWork: {
  feature: ProofOfWorkFeature
  highlights: ProofOfWorkHighlight[]
} = {
  feature: {
    title: "Craftsman Exterior Refresh",
    category: "Exterior Painting",
    description:
      "Careful preparation and a crisp two-color finish brought the facade back to life.",
    before: "/portfolio/placeholders/exterior-feature-before.webp",
    after: "/portfolio/placeholders/exterior-feature-after.webp",
    alt: "Representative exterior painting transformation of a craftsman home",
  },
  highlights: [
    {
      title: "Warm Kitchen Repaint",
      category: "Interior Painting",
      src: "/portfolio/placeholders/interior-kitchen-after.webp",
      alt: "Representative finished kitchen with newly painted walls and cabinetry",
      aspect: "landscape",
    },
    {
      title: "Hand-Painted Tile Detail",
      category: "Decorative Tile Painting",
      src: "/portfolio/placeholders/tile-detail-after.webp",
      alt: "Representative hand-painted decorative tile with terracotta and teal detail",
      aspect: "square",
    },
  ],
}

export type GalleryItem = { src: string; title: string; category: string }

export const gallery: GalleryItem[] = [
  { src: "/portfolio/exterior-after.png", title: "Modern Facade", category: "Exterior" },
  { src: "/portfolio/kitchen-after.png", title: "Kitchen Repaint", category: "Interior" },
  { src: "/portfolio/tile-design.png", title: "Hand-Painted Tile", category: "Design Tile" },
  { src: "/portfolio/interior-after.png", title: "Living Room", category: "Drywall" },
  { src: "/portfolio/driveway-after.png", title: "Clean Driveway", category: "Pressure Wash" },
  { src: "/painter-at-work.png", title: "Detail Work", category: "Craftsmanship" },
]

export const whyChoose: { title: string; description: string }[] = [
  {
    title: "Licensed & Insured",
    description: "Fully covered crews you can trust in and around your home.",
  },
  {
    title: "Upfront Pricing",
    description: "Clear, detailed quotes with no surprise fees. Ever.",
  },
  {
    title: "Premium Materials",
    description: "We use top-tier paints and products built to last for years.",
  },
  {
    title: "On-Time, Every Time",
    description: "We respect your schedule and leave every space spotless.",
  },
  {
    title: "5-Star Local Reputation",
    description: "Hundreds of happy neighbors and a growing referral base.",
  },
  {
    title: "Satisfaction Guarantee",
    description: "We are not done until you are thrilled with the result.",
  },
]

export const steps: { step: string; title: string; description: string }[] = [
  {
    step: "01",
    title: "Free Consultation",
    description: "Tell us about your project. We visit, measure, and listen to your vision.",
  },
  {
    step: "02",
    title: "Detailed Quote",
    description: "You get a transparent, itemized estimate with a clear timeline.",
  },
  {
    step: "03",
    title: "Expert Execution",
    description: "Our vetted crew delivers meticulous work with daily clean-up.",
  },
  {
    step: "04",
    title: "Final Walkthrough",
    description: "We review every detail together and guarantee your satisfaction.",
  },
]

export type TrustPoint = {
  title: string
  description: string
}

export type HomeTrustContent = {
  craftsmanship: [TrustPoint, TrustPoint, TrustPoint]
  service: [TrustPoint, TrustPoint, TrustPoint]
}

export const homeTrust: HomeTrustContent = {
  craftsmanship: [
    {
      title: "Quality Workmanship",
      description:
        "Careful preparation and solid finishes designed to look right and hold up.",
    },
    {
      title: "Attention to Detail",
      description:
        "Edges, surfaces, and final touch-ups receive the same close care.",
    },
    {
      title: "Clean & Respectful Work",
      description:
        "We protect your space, work neatly, and clean up when the job is done.",
    },
  ],
  service: [
    {
      title: "Reliable Communication",
      description:
        "Clear updates keep you informed before, during, and after the work.",
    },
    {
      title: "Flexible Maintenance Services",
      description:
        "One trusted team can handle painting, repairs, upkeep, and smaller home projects.",
    },
    {
      title: "Customer Satisfaction",
      description:
        "We review the finished work with you and address any final details.",
    },
  ],
}

export type HomeProcessStep = {
  step: string
  title: string
  description: string
}

export const homeProcessSteps: [
  HomeProcessStep,
  HomeProcessStep,
  HomeProcessStep,
  HomeProcessStep,
] = [
  {
    step: "1",
    title: "Contact Us",
    description: "Tell us what your home needs and ask any questions.",
  },
  {
    step: "2",
    title: "Get a Free Estimate",
    description:
      "We review the work and provide a clear, no-obligation estimate.",
  },
  {
    step: "3",
    title: "Schedule the Work",
    description: "Choose a time that works, then we confirm the plan.",
  },
  {
    step: "4",
    title: "Enjoy the Finished Result",
    description:
      "We complete the work, clean up, and review the result with you.",
  },
]

export type HomeTestimonial = {
  id: string
  quote: string
  name: string
  service: string
  rating: 1 | 2 | 3 | 4 | 5
  before: string
  after: string
  alt: string
  sourceUrl?: string
}

export type HomeTestimonialsContent = {
  heading: string
  description: string
  disclaimer: string
  reviews: [HomeTestimonial, HomeTestimonial, HomeTestimonial]
  google: {
    reviewsUrl?: string
    writeReviewUrl?: string
  }
}

export const homeTestimonials: HomeTestimonialsContent = {
  heading: "Homeowners notice the care",
  description:
    "Each review connects a homeowner's experience to the before-and-after result from that same project.",
  disclaimer:
    "Sample review content and representative project imagery. Replace with verified reviews and matched photos before launch.",
  reviews: [
    {
      id: "exterior-painting",
      quote:
        "The siding and trim came out clean and even. They kept us updated, protected the plants, and cleaned up each afternoon.",
      name: "Elena M.",
      service: "Exterior Painting",
      rating: 5,
      before: "/portfolio/placeholders/exterior-feature-before.webp",
      after: "/portfolio/placeholders/exterior-feature-after.webp",
      alt: "Representative exterior painting transformation of a craftsman home",
    },
    {
      id: "drywall-repair",
      quote:
        "The drywall patches blend into the wall much better than I expected. They arrived when promised and left the room ready to use.",
      name: "Marcus T.",
      service: "Drywall Repair",
      rating: 5,
      before: "/portfolio/interior-before.png",
      after: "/portfolio/interior-after.png",
      alt: "Representative drywall repair and interior repaint transformation",
    },
    {
      id: "maintenance",
      quote:
        "They worked through our pressure washing and maintenance list carefully, explained what needed attention, and completed everything we discussed.",
      name: "Priya S.",
      service: "Pressure Washing & Maintenance",
      rating: 5,
      before: "/portfolio/driveway-before.png",
      after: "/portfolio/driveway-after.png",
      alt: "Representative pressure washing transformation of a residential driveway",
    },
  ],
  google: {},
}

export type Testimonial = {
  quote: string
  name: string
  location: string
  rating: number
}

export const testimonials: Testimonial[] = [
  {
    quote:
      "UZCASA repainted our entire home exterior and it looks better than the day we bought it. Professional, tidy, and on schedule.",
    name: "Maria & Daniel R.",
    location: "Homeowners",
    rating: 5,
  },
  {
    quote:
      "The design tile work in our kitchen is stunning. Everyone who visits asks who did it. Worth every penny.",
    name: "Jasmine K.",
    location: "Kitchen Remodel",
    rating: 5,
  },
  {
    quote:
      "They fixed water-damaged drywall and repainted two rooms in a weekend. Flawless finish, fair price, great communication.",
    name: "Anthony P.",
    location: "Repeat Client",
    rating: 5,
  },
]

export type HomeContactContent = {
  eyebrow: string
  title: string
  description: string
  emailDraftNote: string
}

export const homeContact: HomeContactContent = {
  eyebrow: "Ready when you are",
  title: "Tell us what your home needs next.",
  description:
    "Share a few details and we’ll prepare the conversation with clear next steps and a free estimate.",
  emailDraftNote:
    "Opens a ready-to-send email in your mail app. Nothing is sent until you review and send it.",
}

export const contact = {
  phone: "(617) 571-1114",
  phoneHref: "tel:+16175711114",
  email: "uzcasa8@gmail.com",
  emailHref: "mailto:uzcasa8@gmail.com",
  gmail: "uzcasa8@gmail.com",
  gmailHref: "mailto:uzcasa8@gmail.com",
  instagram: "https://www.instagram.com/uzcasa8/",
  facebook: "https://www.facebook.com/uzcasa8",
  tiktok: "https://www.tiktok.com/@uzcasa",
  instagramHandle: "@uzcasa8",
}

export const stats: { value: string; label: string }[] = [
  { value: "500+", label: "Projects Completed" },
  { value: "12yrs", label: "Serving Locally" },
  { value: "4.9", label: "Average Rating" },
  { value: "100%", label: "Satisfaction Goal" },
]
