import type { MetadataRoute } from "next"

import { absoluteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/our-work"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/see-your-room"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/design-your-room"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/studio"), changeFrequency: "monthly", priority: 0.5 },
  ]
}
