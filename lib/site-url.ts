export const DEFAULT_SITE_ORIGIN = "https://uzcasa.vercel.app"

export function resolveSiteOrigin(
  value: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): string {
  const url = new URL(value?.trim() || DEFAULT_SITE_ORIGIN)

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("NEXT_PUBLIC_SITE_URL must use http or https")
  }

  return url.origin
}

export const siteOrigin = resolveSiteOrigin()

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${siteOrigin}/`).toString()
}
