import type { PaletteId } from '@/lib/client/visualize-client'

export const swatches = [
  ['Bright white', '#fbfaf5'], ['Chalk white', '#f2efe6'], ['Warm linen', '#e9e1d1'],
  ['Greige', '#c9bfb0'], ['Pebble gray', '#a7a9a4'], ['Taupe', '#8c7f72'],
  ['Charcoal', '#3f4346'], ['Soft black', '#232425'], ['Sage', '#a9b49a'],
  ['Olive', '#6f7356'], ['Forest', '#2f4a3a'], ['Slate blue', '#7d8fa3'],
  ['Harbor blue', '#4f6a86'], ['Navy', '#24344d'], ['Butter yellow', '#ecd58c'],
  ['Terracotta', '#b8694a'], ['Barn red', '#8e3b2f'], ['Blush', '#e2c3b6'],
] as const

export const colorName = (hex: string) => swatches.find(([, value]) => value === hex)?.[0] ?? hex

type Palette = { name: string; wall: string; trim: string; floor: string }
export const palettes: Record<PaletteId, Palette> = {
  bright: { name: 'Bright & airy', wall: '#f2efe6', trim: '#fbfaf5', floor: '#c9a679' },
  warm: { name: 'Warm neutral', wall: '#c9bfb0', trim: '#fbfaf5', floor: '#a8794c' },
  sage: { name: 'Soft sage', wall: '#a9b49a', trim: '#e9e1d1', floor: '#b8946a' },
  coastal: { name: 'Coastal blue', wall: '#b3c1cc', trim: '#fbfaf5', floor: '#d2c2a8' },
  contrast: { name: 'Modern contrast', wall: '#ece6da', trim: '#3f4346', floor: '#5a3f2c' },
  custom: { name: 'My color', wall: '#a9b49a', trim: '#fbfaf5', floor: '#b8946a' },
}
