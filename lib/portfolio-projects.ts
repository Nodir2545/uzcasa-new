export type ProjectImage = {
  src: string
  alt: string
}

export type PortfolioProject = {
  slug: string
  title: string
  category: string
  summary: string
  condition: string
  workCompleted: string
  result: string
  before: ProjectImage
  after: ProjectImage
  gallery: readonly [ProjectImage, ProjectImage]
  review: {
    quote: string
    attribution: "Sample homeowner"
    isSample: true
  }
}

// Replace representative imagery and sample reviews with verified UZCASA
// project material while keeping this public project contract stable.
export const portfolioProjects = [
  {
    slug: "craftsman-exterior-refresh",
    title: "Craftsman Exterior Refresh",
    category: "Interior & Exterior Painting",
    summary:
      "A weathered craftsman exterior receives careful preparation and a crisp two-color repaint.",
    condition:
      "Faded siding, worn trim, and small surface defects made the facade look tired.",
    workCompleted:
      "Representative scope: surface preparation, minor repairs, priming, and a two-color exterior finish.",
    result:
      "The finished facade has cleaner lines, sharper trim definition, and a more consistent appearance.",
    before: {
      src: "/portfolio/placeholders/exterior-feature-before.webp",
      alt: "Weathered craftsman house exterior before representative painting work",
    },
    after: {
      src: "/portfolio/placeholders/exterior-feature-after.webp",
      alt: "Craftsman house exterior after a representative two-color painting finish",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/exterior-feature-after.webp",
        alt: "Finished craftsman facade showing the clean siding and trim contrast",
      },
      {
        src: "/portfolio/exterior-after.png",
        alt: "Representative completed exterior painting project viewed from the street",
      },
    ],
    review: {
      quote:
        "The preparation was thorough, communication was clear, and the exterior looked clean when the work was finished.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "hand-painted-tile-detail",
    title: "Hand-Painted Tile Detail",
    category: "Decorative / Tile Painting",
    summary:
      "A dated backsplash becomes a carefully painted geometric feature with restrained color and clean detail.",
    condition:
      "The existing tile was sound but visually dated and disconnected from the surrounding finishes.",
    workCompleted:
      "Representative scope: cleaning, surface preparation, layout planning, and hand-painted tile detailing.",
    result:
      "The backsplash gains a distinctive pattern while remaining balanced with the rest of the kitchen.",
    before: {
      src: "/portfolio/placeholders/decorative-tile-before.webp",
      alt: "Plain cream kitchen backsplash before representative decorative tile painting",
    },
    after: {
      src: "/portfolio/placeholders/decorative-tile-after.webp",
      alt: "Kitchen backsplash after representative hand-painted geometric tile detailing",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/decorative-tile-after.webp",
        alt: "Completed decorative backsplash shown across the kitchen counter",
      },
      {
        src: "/portfolio/placeholders/tile-detail-after.webp",
        alt: "Close view of representative hand-painted terracotta and teal tile detail",
      },
    ],
    review: {
      quote:
        "The painted tile detail gave the room character without making the space feel busy.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "living-room-wall-repair",
    title: "Living Room Wall Repair",
    category: "Drywall Repair",
    summary:
      "A damaged living-room wall is repaired, blended, and repainted for a clean, continuous finish.",
    condition:
      "Visible wall damage and uneven paint interrupted an otherwise calm living-room surface.",
    workCompleted:
      "Representative scope: patching, sanding, surface blending, priming, and repainting the repaired wall.",
    result:
      "The repaired area blends into the surrounding wall and restores an even finished surface.",
    before: {
      src: "/portfolio/interior-before.png",
      alt: "Living-room wall before representative drywall repair and repainting",
    },
    after: {
      src: "/portfolio/interior-after.png",
      alt: "Living-room wall after representative drywall repair and repainting",
    },
    gallery: [
      {
        src: "/portfolio/interior-after.png",
        alt: "Finished living room showing the repaired and evenly painted wall",
      },
      {
        src: "/portfolio/interior-before.png",
        alt: "Living-room wall condition before the representative repair work",
      },
    ],
    review: {
      quote:
        "The repaired area blended into the wall, and the room was left clean at the end of the day.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "driveway-surface-clean",
    title: "Driveway Surface Clean",
    category: "Pressure Washing",
    summary:
      "A stained residential driveway receives a controlled surface clean that restores a more even appearance.",
    condition:
      "Ground-in dirt and organic staining had darkened the driveway and softened its edges.",
    workCompleted:
      "Representative scope: surrounding-area preparation, controlled pressure washing, and a final surface rinse.",
    result:
      "The driveway looks brighter and more consistent without changing the surrounding landscaping.",
    before: {
      src: "/portfolio/driveway-before.png",
      alt: "Stained residential driveway before representative pressure washing",
    },
    after: {
      src: "/portfolio/driveway-after.png",
      alt: "Residential driveway after representative pressure washing",
    },
    gallery: [
      {
        src: "/portfolio/driveway-after.png",
        alt: "Cleaned driveway surface showing a brighter and more even finish",
      },
      {
        src: "/portfolio/driveway-before.png",
        alt: "Driveway surface condition before the representative cleaning work",
      },
    ],
    review: {
      quote:
        "They arrived when expected and made a noticeable difference without leaving a mess around the house.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "entry-and-trim-refresh",
    title: "Entry and Trim Refresh",
    category: "Home Maintenance",
    summary:
      "Small entryway repairs and a careful trim refresh make a frequently used space feel maintained again.",
    condition:
      "Scuffed trim, small caulk gaps, and a worn threshold had accumulated around the entry.",
    workCompleted:
      "Representative scope: minor adjustments, caulk repair, surface preparation, and trim repainting.",
    result:
      "The entry looks cleaner and better maintained without introducing unnecessary renovation work.",
    before: {
      src: "/portfolio/placeholders/maintenance-entry-before.webp",
      alt: "Worn residential entry and trim before representative home maintenance",
    },
    after: {
      src: "/portfolio/placeholders/maintenance-entry-after.webp",
      alt: "Residential entry and trim after representative maintenance and repainting",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/maintenance-entry-after.webp",
        alt: "Completed entry maintenance showing repaired trim and a clean threshold",
      },
      {
        src: "/portfolio/placeholders/maintenance-entry-before.webp",
        alt: "Entry trim and threshold condition before representative maintenance",
      },
    ],
    review: {
      quote:
        "Several small repairs were handled in one visit, and everything was explained clearly.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "kitchen-and-fixture-update",
    title: "Kitchen and Fixture Update",
    category: "Other Home Improvement Services",
    summary:
      "A practical kitchen update combines refreshed paint with carefully selected fixture and hardware changes.",
    condition:
      "Worn hardware, an older faucet, and tired wall paint made the kitchen feel less cared for.",
    workCompleted:
      "Representative scope: wall preparation and painting, faucet replacement, and cabinet-hardware updates.",
    result:
      "The kitchen feels cleaner and more current while preserving its existing layout and cabinetry.",
    before: {
      src: "/portfolio/placeholders/kitchen-fixture-before.webp",
      alt: "Dated kitchen fixtures and wall finish before representative improvement work",
    },
    after: {
      src: "/portfolio/placeholders/kitchen-fixture-after.webp",
      alt: "Kitchen after representative paint, faucet, and cabinet-hardware updates",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/kitchen-fixture-after.webp",
        alt: "Completed kitchen update showing refreshed paint and restrained fixtures",
      },
      {
        src: "/portfolio/placeholders/interior-kitchen-after.webp",
        alt: "Representative finished kitchen with coordinated paint and cabinetry",
      },
    ],
    review: {
      quote:
        "The updates were completed carefully, and it was easy to stay informed throughout the work.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
] as const satisfies readonly PortfolioProject[]

export const featuredPortfolioProject = portfolioProjects[0]
export const homepagePortfolioProjects = portfolioProjects.slice(1, 3)

export function getPortfolioProject(slug: string) {
  return portfolioProjects.find((project) => project.slug === slug)
}
