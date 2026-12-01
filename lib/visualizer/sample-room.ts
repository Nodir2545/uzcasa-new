import type { PaletteId } from '@/lib/client/visualize-client'
import { palettes } from './colors'

type Point = [number, number]
type Surface = Point[]

function shade(hex: string, factor: number) {
  const channels = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16)
    return Math.round(factor < 1 ? channel * factor : channel + (255 - channel) * (factor - 1))
  })
  return 'rgb(' + channels.join(',') + ')'
}

const cache = new Map<string, string>()

// Keep encoded images rather than a 1200 × 800 canvas for every choice.
export function sampleRoom(palette?: PaletteId, customHex = palettes.custom.wall) {
  const key = palette === 'custom' ? customHex : palette ?? 'original'
  const cached = cache.get(key)
  if (cached) return cached

  const unfinished = !palette
  const colors = palettes[palette ?? 'bright']
  const wall = unfinished ? '#d6ccc3' : palette === 'custom' ? customHex : colors.wall
  const trim = unfinished ? '#e4dfd7' : colors.trim
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 800
  const ctx = canvas.getContext('2d')!
  function path(points: Surface) {
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for (const point of points.slice(1)) ctx.lineTo(...point)
    ctx.closePath()
  }
  function polygon(points: Surface, fill: string | CanvasGradient) {
    path(points)
    ctx.fillStyle = fill
    ctx.fill()
  }
  function rect(x: number, y: number, width: number, height: number, fill: string | CanvasGradient) {
    ctx.fillStyle = fill
    ctx.fillRect(x, y, width, height)
  }
  function line(a: Point, b: Point, color: string, width: number) {
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  function oval(x: number, y: number, rx: number, ry: number, tilt: number, fill: string) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI)
    ctx.fillStyle = fill
    ctx.fill()
  }
  function gradient(x: number, y: number, endX: number, endY: number, start: string, end: string) {
    const fill = ctx.createLinearGradient(x, y, endX, endY)
    fill.addColorStop(0, start)
    fill.addColorStop(1, end)
    return fill
  }

  const ceiling: Surface = [[0, 0], [1200, 0], [950, 90], [250, 90]]
  const back: Surface = [[250, 90], [950, 90], [950, 560], [250, 560]]
  const left: Surface = [[0, 0], [250, 90], [250, 560], [0, 800]]
  const right: Surface = [[950, 90], [1200, 0], [1200, 800], [950, 560]]
  const floor: Surface = [[0, 800], [250, 560], [950, 560], [1200, 800]]
  polygon(ceiling, unfinished ? '#e2ded8' : '#f6f5f1')
  const ink = '#141617'
  const pencil = '#4b5156'
  const paper = '#f1f1ec'
  const stock = '#fdfdfa'
  function outlined(points: Surface, fill: string, width = 3) {
    polygon(points, fill)
    ctx.strokeStyle = ink
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.stroke()
  }

  if (unfinished) {
    polygon(back, wall)
    polygon(left, '#b9bec2')
    polygon(right, '#c9c9c1')
    polygon(floor, '#9b8b78')

    // Stagger the drywall joints above and below the horizontal taped seam.
    for (const x of [454, 843]) rect(x, 90, 14, 232, paper)
    for (const x of [330, 705]) rect(x, 322, 14, 238, paper)
    rect(250, 315, 700, 14, paper)
    polygon([[0, 301], [250, 315], [250, 329], [0, 322]], paper)
    polygon([[950, 315], [1200, 301], [1200, 322], [950, 329]], paper)
    polygon([[93, 34], [106, 38], [106, 307], [93, 306]], paper)
    for (const [edge, backEdge] of [[200, 362], [940, 780]]) {
      line([edge, 0], [backEdge, 90], paper, 9)
    }
    line([250, 90], [950, 90], pencil, 2)
    for (const x of [250, 950]) line([x, 90], [x, 560], pencil, 2)

    // Primer passes overlap with squared roller ends. Small skimmed fastener
    // heads follow the stud lines, leaving most of the wall field exposed.
    rect(275, 137, 56, 144, paper)
    rect(325, 148, 61, 138, paper)
    rect(380, 144, 38, 128, paper)
    rect(827, 360, 41, 74, paper)
    rect(865, 352, 47, 76, paper)
    for (const [x, y] of [[500, 176], [500, 249], [645, 456], [645, 511], [918, 191]]) {
      polygon([[x - 9, y], [x - 4, y - 4], [x + 8, y - 3], [x + 6, y + 3], [x - 8, y + 4]], paper)
    }

    // Subfloor panel joints converge with the two side walls.
    line([250, 560], [0, 800], pencil, 2)
    line([950, 560], [1200, 800], pencil, 2)
    line([250, 560], [950, 560], pencil, 2)
    line([795, 560], [976, 800], pencil, 2)
    line([126, 681], [1076, 681], pencil, 2)
  } else {
    const daylight = ctx.createRadialGradient(690, 260, 40, 620, 330, 640)
    daylight.addColorStop(0, shade(wall, 1.07))
    daylight.addColorStop(1, shade(wall, 0.9))
    polygon(back, daylight)
    polygon(left, gradient(0, 0, 250, 0, shade(wall, 0.76), shade(wall, 0.86)))
    polygon(right, gradient(950, 0, 1200, 0, shade(wall, 0.93), shade(wall, 0.82)))
    polygon(floor, gradient(0, 560, 0, 800, shade(colors.floor, 0.86), shade(colors.floor, 1.04)))
    ctx.save()
    path(floor)
    ctx.clip()
    for (let i = -9; i <= 9; i++) line([600 + i * 40, 560], [600 + i * 110, 800], 'rgba(50,30,15,.22)', 2)
    ctx.restore()
  }

  // The door and window stay in the same position in every design.
  polygon([[1012, 169], [1112, 159], [1112, 716], [1012, 620]], trim)
  polygon([[1024, 180], [1100, 172], [1100, 704], [1024, 631]], unfinished ? '#f3f1ec' : shade(trim, 0.97))
  oval(1090, 452, 5, 5, 0, '#b9a37a')
  rect(556, 146, 248, 262, trim)
  rect(570, 160, 220, 234, unfinished ? '#bcd7ea' : gradient(0, 160, 0, 394, '#bcd7ea', '#eaf2f6'))
  rect(675, 160, 10, 234, trim)
  rect(570, 272, 220, 10, trim)
  rect(546, 404, 268, 14, trim)
  rect(400, 470, 14, 22, '#efece6')
  rect(880, 470, 14, 22, '#efece6')

  if (unfinished) {
    ctx.strokeStyle = pencil
    ctx.lineWidth = 2
    ctx.strokeRect(556, 146, 248, 258)
    ctx.strokeRect(570, 160, 220, 234)
    ctx.strokeRect(546, 404, 268, 14)
    line([1024, 180], [1024, 631], pencil, 2)

    // A folded canvas hem and a turned corner give the cloth weight on the floor.
    outlined([[244, 592], [437, 577], [536, 585], [696, 581], [733, 638],
      [781, 699], [758, 719], [535, 734], [480, 725], [173, 748], [186, 691]], paper)
    polygon([[186, 691], [250, 639], [207, 705], [173, 748]], '#c9c9c1')
    polygon([[696, 581], [733, 638], [694, 620]], '#c9c9c1')
    outlined([[781, 699], [758, 719], [706, 722]], stock, 2)
    line([182, 740], [478, 718], pencil, 2)
    line([481, 718], [534, 727], pencil, 2)
    line([534, 727], [698, 716], pencil, 2)

    // Rear stays sit behind the climbing face of the folding stepladder.
    const rail = '#f2c230'
    outlined([[379, 307], [391, 304], [494, 600], [482, 604]], '#b9bec2')
    outlined([[459, 302], [471, 301], [585, 604], [572, 608]], '#b9bec2')
    line([448, 497], [531, 481], pencil, 6)
    line([461, 490], [553, 531], pencil, 6)
    outlined([[380, 310], [394, 310], [337, 654], [321, 657]], rail)
    outlined([[458, 306], [472, 305], [467, 647], [451, 648]], rail)
    for (let step = 1; step <= 5; step++) {
      const y = 323 + step * 50
      const leftX = 385 - step * 8.5
      const rightX = 462 - step
      outlined([[leftX, y], [rightX, y - 5], [rightX, y + 3], [leftX - 2, y + 8]], paper, 2)
    }
    outlined([[375, 301], [462, 297], [477, 304], [474, 319], [373, 324]], pencil)
    polygon([[322, 641], [339, 639], [337, 655], [319, 658]], ink)
    polygon([[451, 633], [468, 632], [468, 648], [450, 650]], ink)
  } else {
    rect(250, 532, 700, 28, trim)
    polygon([[0, 770], [250, 532], [250, 560], [0, 800]], shade(trim, 0.95))
    polygon([[950, 532], [1200, 770], [1200, 800], [950, 560]], shade(trim, 0.95))
    line([250, 90], [250, 532], shade(wall, 0.72), 2)
    line([950, 90], [950, 532], shade(wall, 0.72), 2)
  }

  const result = canvas.toDataURL('image/jpeg', 0.88)
  cache.set(key, result)
  return result
}
