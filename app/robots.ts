import type { MetadataRoute } from "next"

import { absoluteUrl, siteOrigin } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/warm", "/bold"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteOrigin,
  }
}
