export const mediaTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/3gpp',
]
const MB = 1024 * 1024
export const maxTotalBytes = 400 * MB
export const MEDIA_LIMITS = {
  maxFiles: 10,
  maxImageBytes: 25 * MB,
  maxVideoBytes: 100 * MB,
  accept: [...mediaTypes, '.heic', '.heif', '.3gp'].join(','),
}
export function validFile(size: unknown, contentType: unknown): boolean {
  return (
    typeof contentType === 'string' &&
    mediaTypes.includes(contentType) &&
    typeof size === 'number' &&
    Number.isSafeInteger(size) &&
    size > 0 &&
    size <= (contentType.startsWith('video/') ? MEDIA_LIMITS.maxVideoBytes : MEDIA_LIMITS.maxImageBytes)
  )
}
export type MediaItem = { url: string; pathname: string; name: string; size: number; contentType: string }
