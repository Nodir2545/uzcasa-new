import type { VisualizeRequest } from '../client/visualize-client'

export const emptyPrompt =
  'Remove all furniture and movable objects from this room: sofas, chairs, stools, tables, beds, rugs, lamps, plants, decor, art, cushions, boxes and pallets. Keep everything architectural exactly as it is: walls, windows and their frames, the view outside, doors, the floor material, the ceiling, columns, built-in cabinets and counters, light fixtures and the lighting. Fill the cleared areas with the same floor and wall so the room looks empty and unfurnished, photographed the same way. Do not add anything.'
export const furnishedQuestion =
  'Does this room contain movable furniture or loose objects such as sofas, chairs, tables, beds, rugs, boxes or decor?'
export const keptQuestion =
  'The first image is a real room; the second is an edited copy. Ignoring furniture and loose objects, are the walls, windows, window frames, doors, floor material, ceiling, columns and built-in fixtures in the second image the same as in the first, in the same places?'
export const emptyQuestion =
  'Is the second image an empty room with no movable furniture or loose objects left in it?'
export const corridorQuestion =
  'Is there any furniture or object placed inside a corridor, hallway, doorway or narrow walkway, blocking the path?'
const briefs = {
  modern:
    'A clean-lined modern home with walnut furniture, a textured cream rug and simple contemporary upholstery.',
  traditional:
    'A traditional New England home with turned-wood furniture, soft upholstered seating and a muted patterned rug.',
  family: 'A comfortable family home with washable upholstery, rounded corners and practical closed storage.',
  minimal: 'A minimal home with a few pale oak pieces, neutral linen and generous open floor space.',
}
const palettes = {
  bright: ['Chalk white', '#f2efe6', 'bright white semi-gloss', 'bright white'],
  warm: ['Warm greige', '#c9bfb0', 'bright white semi-gloss', 'bright white'],
  sage: ['Soft sage', '#a9b49a', 'warm linen white (#e9e1d1) semi-gloss', 'deep navy'],
  coastal: ['Soft coastal blue-gray', '#b3c1cc', 'bright white semi-gloss', 'navy blue'],
  contrast: ['Warm white', '#ece6da', 'charcoal gray (#3f4346) semi-gloss', 'charcoal gray'],
}
export function colors(req: VisualizeRequest) {
  const palette = req.palette || 'bright'
  const [name, hex, trim, door] =
    palette === 'custom'
      ? [req.customName || req.customHex!, req.customHex!, 'bright white semi-gloss', 'bright white']
      : palettes[palette]
  return { name, wall: name + ' (' + hex + ')', trim, door }
}
export function styleBrief(req: VisualizeRequest) {
  return briefs[req.stageStyle || 'modern']
}
export function stagePrompt(req: VisualizeRequest) {
  return (
    'Dress this real ' +
    req.room +
    ' as a photorealistic furnished home. Art direction, identical for every wall of this room: ' +
    styleBrief(req) +
    ' Use only furniture appropriate to this space. Keep the architecture exactly as photographed: the same walls, ceiling, roof structure, columns, windows and the view through them, doors, floor material, light fixtures, camera position and perspective. Place furniture and props believably on the floor and against walls, at real-world scale. Natural exposure. Keep corridors, hallways, doorways and walkways completely clear: place furniture only where the room has open floor, never inside a corridor or blocking a door. Keep existing signs exactly. No new text or people.'
  )
}
export function finishPrompt(req: VisualizeRequest) {
  const color = colors(req),
    jobs = req.work || ['paint', 'repair', 'clean']
  const exterior = req.room === 'exterior'
  return [
    'Show the same ' +
      req.room +
      ' professionally finished by UZCASA. Preserve the camera, geometry, perspective and lighting exactly.',
    exterior
      ? 'Keep the roof, landscaping, sky, neighbors and all openings. Freshly paint siding ' +
        color.wall +
        ', fascia and trim ' +
        color.trim +
        ', front door ' +
        color.door +
        '.'
      : 'Freshly paint walls ' +
        color.wall +
        ' in eggshell, ceiling flat bright white, trim and casings ' +
        color.trim +
        ', doors ' +
        color.door +
        '. Keep the windows, doors, outlets, vents, light fixtures and original floor material.',
    jobs.includes('repair') &&
      (exterior
        ? 'Repair damaged siding and fascia.'
        : 'Repair drywall cracks, holes, seams, peeling paint and ceiling damage.'),
    jobs.includes('clean') &&
      (exterior
        ? 'Pressure-wash siding, walkways, steps and driveway. Tidy away debris and tools.'
        : 'Remove dust, construction debris, buckets and tools. Leave the room clean.'),
    'Keep every piece of furniture exactly as photographed, in the same position, shape and upholstery.',
    jobs.includes('cabinets')
      ? 'Paint cabinet fronts ' +
        (req.cabinetName || '') +
        ' ' +
        (req.cabinetHex || color.trim) +
        '. Preserve hardware, shape, counters and appliances.'
      : 'Keep existing cabinetry exactly.',
    'Photorealistic natural exposure. No new people, logos, text or watermarks.',
  ]
    .filter(Boolean)
    .join(' ')
}
