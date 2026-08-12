import type { MetadataRoute } from "next"

import { portfolioProjects } from "@/lib/portfolio-projects"
import { absoluteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/our-work"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...portfolioProjects.map((project) => ({
      url: absoluteUrl(`/our-work/${project.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ]
}
