export type MobileContactVisibility = {
  heroIntersecting: boolean
  contactIntersecting: boolean
}

export function shouldShowMobileContactBar({
  heroIntersecting,
  contactIntersecting,
}: MobileContactVisibility) {
  return !heroIntersecting && !contactIntersecting
}
