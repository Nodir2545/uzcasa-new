import type { RoomKind } from '@/lib/client/visualize-client'
import { WISHES_MAX } from '@/lib/client/visualize-client'

/** Tap-to-add ideas. They only write into the box, so the visitor can edit every word. */
const ideas: Record<RoomKind, string[]> = {
  room: ['Smooth white walls', 'Warm beige walls', 'New light oak floor', 'White trim and doors', 'Recessed ceiling lights', 'One dark accent wall', 'Modern furniture'],
  kitchen: ['White shaker cabinets', 'Navy lower cabinets', 'White subway tile backsplash', 'Light stone countertops', 'New light oak floor', 'Under-cabinet lights'],
  bathroom: ['White tile to the ceiling', 'Walk-in glass shower', 'Floating oak vanity', 'Gray stone-look floor tile', 'Round mirror with a light', 'Matte black faucets'],
  exterior: ['Fresh white siding', 'Sage green siding', 'Black shutters', 'Red front door', 'White trim', 'Clean walkway and steps'],
}
const examples: Record<RoomKind, string> = {
  room: 'Example: fix the cracked walls, paint them warm white, put in a light wood floor, and make it feel cozy.',
  kitchen: 'Example: paint the old cabinets white, add a tile backsplash, keep the floor.',
  bathroom: 'Example: new white tile, a glass shower instead of the tub, and brighter light.',
  exterior: 'Example: repair the peeling siding, paint it light gray with white trim and a navy door.',
}

export function WishesField({ id, label, room, value, change, hint }: {
  id: string; label: string; room: RoomKind; value: string; change: (value: string) => void; hint?: string
}) {
  function add(idea: string) {
    const text = value.trim().replace(/[.,;]$/, '')
    const next = text ? text + ', ' + idea.toLowerCase() : idea
    if (next.length <= WISHES_MAX) change(next)
  }
  return <div className="grid gap-3">
    <label className="field"><span>{label}</span>
      <textarea id={id} className="input" rows={4} maxLength={WISHES_MAX} value={value} placeholder={examples[room]}
        aria-describedby={id + '-hint'} onChange={event => change(event.target.value)} />
    </label>
    <p id={id + '-hint'} className="text-base text-muted">{hint ?? 'Write it your way, in any language.'}{value.length > WISHES_MAX - 100 && ' ' + (WISHES_MAX - value.length) + ' characters left.'}</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Ideas to add to your wishes">
      {ideas[room].map(idea => <button key={idea} type="button" className="chip" disabled={value.toLowerCase().includes(idea.toLowerCase())}
        onClick={() => add(idea)}><span aria-hidden="true">+</span> {idea}</button>)}
    </div>
  </div>
}
