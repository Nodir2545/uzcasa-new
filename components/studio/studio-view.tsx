import { useState, useId, useCallback, type CSSProperties, type MouseEvent, type Ref } from "react";
import Image from "next/image";
import poster from "./exterior-poster.webp";
import {
  colorKey,
  colorName,
  exterior,
  exteriorSchemes,
  floorNames,
  initialColors,
  interiorSchemes,
  interiors,
  planNames,
  partName,
  roomById,
  rooms,
  schemeColors,
  swatchesFor,
  type Colors,
  type Part,
  type RoomId,
  type Scheme,
} from "@/lib/studio/catalog";
import type { Floor } from "@/lib/studio/plan";
import { FloorPlan, PlanDrawing } from "./floor-plan";

type Props = {
  ready?: boolean;
  walking?: boolean;
  walkHint?: boolean;
  destination?: string;
  blockedSteps?: number;
  planRef?: Ref<HTMLElement>;
  onWalk?: () => void;
  onLeave?: () => void;
  canvasKey?: number;
  onMarker?: (floor: Floor, marker: SVGGElement | null) => void;
  copied?: boolean;
  shareUrl?: string;
  onStep?: () => void;
  onStairs?: () => void;
  onShare?: () => void;
  onPlanRoom?: (id: RoomId) => void;
  overview?: null | "all" | Floor;
  onView?: (view: "outside" | "all" | Floor) => void;
  tagLayerRef?: Ref<HTMLDivElement>;
  roomId?: RoomId;
  part?: Part;
  colors?: Colors;
  canvasRef?: Ref<HTMLCanvasElement>;
  mode?: "poster" | "model" | "fallback";
  announcement?: string;
  onRoom?: (id: RoomId) => void;
  onPart?: (part: Part) => void;
  onColor?: (hex: string) => void;
  onScheme?: (scheme: Scheme) => void;
  onTurn?: (degrees: number) => void;
  onQuote?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

const posterColors = initialColors();
const dotClass = "inline-block size-4 shrink-0 rounded-full border border-ink/25";
const headingClass = "display text-2xl text-ink";

function Arrow({ left = false }: { left?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={left ? "rotate-180" : ""}
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

function MiniPlan({ floor, roomId, onRoom, onMarker }: {
  floor: Floor; roomId: RoomId; onRoom: Props["onPlanRoom"]; onMarker: Props["onMarker"];
}) {
  const [shown, setShown] = useState(floor);
  const marker = useCallback((el: SVGGElement | null) => onMarker?.(shown, el), [onMarker, shown]);
  return <div className="studio-mini-plan">
    <div role="group" aria-label="Map floor">
      {([1, 2] as const).map(f => <button type="button" key={f} aria-label={`Show floor ${f} plan`}
        aria-current={f === floor ? "location" : undefined} aria-pressed={f === shown} onClick={() => setShown(f)}>{f}</button>)}
    </div>
    <PlanDrawing floor={shown} roomId={roomId} onRoom={onRoom} markerRef={marker} />
  </div>;
}

// The poster uses the same responsive markup and default selections as the live
// editor, so its intrinsic height also matches at large text sizes and narrow widths.
export function StudioView({
  roomId = exterior.id,
  part = "siding",
  colors = posterColors,
  mode = "poster",
  ready = false, walking = false, walkHint, destination, blockedSteps = 0, planRef, onWalk, onLeave, onStairs, onShare, onPlanRoom,
  canvasRef, canvasKey, onMarker, onStep, copied, shareUrl,
  overview = null,
  tagLayerRef,
  onView,
  announcement,
  onRoom,
  onPart,
  onColor,
  onScheme,
  onTurn,
  onQuote,
}: Props) {
  const room = roomById[roomId],
    outside = room.floor === 0;
  const inOverview = mode === "model" && overview !== null;
  const walkButton = mode === "model" && !inOverview && !outside && (!walking || roomId === "stair" || roomId === "hall2")
    ? <button type="button" className="btn btn-primary pointer-events-auto min-h-11 px-4" onClick={walking ? onStairs : onWalk}>
        {walking ? room.floor === 1 ? "Go upstairs" : "Go downstairs" : "Walk inside"}
      </button> : null;
  const stepLabel = <span key={blockedSteps} className={blockedSteps ? "studio-step-nudge" : undefined}>Step forward</span>;
  const floorTitle = overview === 1 || overview === 2 ? floorNames[overview] : "Inside the whole house";
  const title = inOverview ? floorTitle : room.name;
  const radioName = useId();
  const currentHex = colors[colorKey(roomId, part)];
  const summary = room.parts
    .map((p) => partName(room, p).toLowerCase() + " " + colorName(p, colors[colorKey(roomId, p)]))
    .join(", ");
  const schemes = outside ? exteriorSchemes : interiorSchemes;
  const activeScheme = schemes.find((scheme) =>
    Object.entries(schemeColors(scheme, outside)).every(([key, hex]) => colors[key] === hex),
  );
  const samples: Part[] = outside
    ? ["siding", "trim", "door", "shutters"]
    : ["walls", "cabinets", "sofa", "floor"];
  const palette = swatchesFor(part);
  const swatches = palette.some((s) => s.hex === currentHex)
    ? palette
    : [...palette, { name: colorName(part, currentHex), hex: currentHex }];

  return (
    <section aria-label="3D color studio" aria-busy={mode === "poster"} className="font-body text-lg text-ink">
      <div
        inert={mode === "poster" ? true : undefined}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]"
      >
        <div className="tint-label flex min-w-0 flex-col overflow-hidden border-2 border-ink max-lg:sticky max-lg:top-[76px] max-lg:z-20 max-lg:h-[46svh] max-lg:shadow-[0_-18px_0_0_var(--color-paper)] max-lg:min-h-64 [@media(max-height:700px)]:static [@media(max-height:700px)]:h-auto">
          <header className="tint-label__head shrink-0">
            <h2>
              <span className="max-sm:hidden">3D studio · </span>
              {title}
            </h2>
            {walking ? <span>Floor {room.floor}</span> : mode === "model" && !outside && !inOverview ? (
              <button type="button" className="studio-floor-back" onClick={() => room.floor && onView?.(room.floor)}>
                ← Floor {room.floor}
              </button>
            ) : <span className="hidden lg:inline">{inOverview && overview === "all" ? "Both floors" : inOverview ? "" : floorNames[room.floor]}</span>}
          </header>
          <div className="studio-canvas-wrap relative min-h-0 flex-1 border-b-2 border-ink bg-linear-to-b from-forest/10 via-paper to-forest/5 max-lg:border-b-0 lg:h-[clamp(20rem,56vw,34rem)] lg:flex-none [@media(max-height:700px)]:aspect-[4/3] [@media(max-height:700px)]:flex-none">
            {mode === "fallback" ? (
              <div className="absolute inset-0 overflow-y-auto bg-paper p-4 sm:p-6">
                <h3 className={headingClass}>{room.name} colors</h3>
                <p className="my-2 text-muted">
                  The 3D view is unavailable. You can still choose colors and request a quote.
                </p>
                <ul className="grid gap-2">
                  {room.parts.map((p) => {
                    const hex = colors[colorKey(roomId, p)];
                    return (
                      <li className="flex items-center gap-3" key={p}>
                        <span aria-hidden="true" className={dotClass} style={{ backgroundColor: hex }} />
                        <span>
                          <strong>{partName(room, p)}</strong> · {colorName(p, hex)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : mode === "model" ? (
              <canvas
                key={canvasKey}
                ref={canvasRef}
                tabIndex={0}
                role="img"
                aria-label={walking ? `Walking in the ${room.name.toLowerCase()}, floor ${room.floor}. Drag to look. Click or tap to walk. W/A/S/D or arrows move and turn. Escape finishes walking.` : inOverview
                  ? `3D model: ${overview === "all" ? "the inside of the whole house, both floors" : "the " + floorTitle.toLowerCase()}. Click or tap a room to paint it. Left and right arrows turn.`
                  : `3D model: ${room.name}, ${summary}. Left and right arrows turn. ${outside ? "Click or tap the house to look inside." : "Click or tap a room."}`}
                aria-describedby={radioName + "-hint"}
                className="block size-full touch-pan-y cursor-grab active:cursor-grabbing focus-visible:-outline-offset-4"
              />
            ) : null}
            {mode !== "fallback" && !ready && (
              <Image src={poster} alt="" fill unoptimized className="pointer-events-none object-contain" />
            )}
            {mode === "model" && (
              <>
                <div ref={tagLayerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
                  {interiors.map((r, i) => (
                    <button type="button" key={r.id} data-room={r.id} className="house-tag"
                      aria-label={`${r.name}, ${floorNames[r.floor].toLowerCase()}`}
                      style={{ "--tag-delay": `${i * 18}ms` } as CSSProperties}
                      onClick={() => onRoom?.(r.id)}>
                      <span>{planNames[r.id]}</span>
                    </button>
                  ))}
                </div>
                {walking ? <>
                  <button type="button" className="btn btn-secondary absolute top-2 left-2 min-h-11 !bg-paper" onClick={onLeave}>Done walking</button>
                  {room.floor !== 0 && <MiniPlan key={room.floor} floor={room.floor} roomId={roomId} onRoom={onPlanRoom} onMarker={onMarker} />}
                  {walkButton && <div className="absolute left-2 top-16 lg:hidden">{walkButton}</div>}
                  {destination && <div className="studio-route-pill">{destination}</div>}
                  <div aria-hidden="true" data-visible={!destination && walkHint || undefined} className="studio-walk-hint lg:hidden">Drag to look · Tap where you want to go</div>
                </> : <div role="group" aria-label="View" data-studio-control className="studio-view-switch">
                  {(["outside", "all", 1, 2] as const).map((v) => (
                    <button type="button" key={v} aria-pressed={v === "outside" ? outside : overview === v}
                      onClick={() => onView?.(v)}>
                      {v === "outside" ? "Outside" : v === "all" ? "Inside" : `Floor ${v}`}
                    </button>
                  ))}
                </div>}
              </>
            )}
            {/* on phones the turn buttons sit on the view itself, so the house gets the height */}
            {mode !== "fallback" && (
              <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between lg:hidden">
                <button
                  type="button"
                  data-studio-control aria-label="Turn left"
                  className="btn btn-secondary btn-sm pointer-events-auto size-11 rounded-full !bg-card !p-0 shadow-[0_2px_6px_rgb(20_22_23/0.25)]"
                  onClick={() => onTurn?.(walking ? -30 : -15)}
                >
                  <Arrow left />
                </button>
                {walking ? <button type="button" className="btn btn-secondary pointer-events-auto min-h-14 self-center rounded-full !bg-paper" onClick={onStep}>{stepLabel}</button> :
                  walkButton ?? <span data-studio-control className="studio-phone-caption">{outside ? "Tap the house to look inside" : "Tap a room to paint it"}</span>}
                <button
                  type="button"
                  data-studio-control aria-label="Turn right"
                  className="btn btn-secondary btn-sm pointer-events-auto size-11 rounded-full !bg-card !p-0 shadow-[0_2px_6px_rgb(20_22_23/0.25)]"
                  onClick={() => onTurn?.(walking ? 30 : 15)}
                >
                  <Arrow />
                </button>
              </div>
            )}
          </div>
          <div className="hidden shrink-0 content-center justify-items-start gap-1 px-5 py-2 lg:grid lg:min-h-[94px]">
            {mode !== "fallback" && (
              <>
                <span id={radioName + "-hint"} className="text-base text-muted">
                  {walking ? "Drag to look · Tap where you want to go" : inOverview ? "Drag sideways to turn. Tap a room to go in."
                    : outside ? "Drag sideways to turn. Tap the house to see inside." : "Drag sideways to turn. Tap another room to move there."}
                </span>
                <div className="flex flex-wrap gap-2">
                  {walkButton}
                  {walking && <button type="button" className="btn btn-secondary btn-sm" onClick={onStep}>{stepLabel}</button>}
                  <button type="button" className="btn btn-secondary btn-sm max-sm:gap-1 max-sm:px-2" onClick={() => onTurn?.(walking ? -30 : -15)}>
                    <Arrow left />
                    Turn left
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm max-sm:gap-1 max-sm:px-2" onClick={() => onTurn?.(walking ? 30 : 15)}>
                    Turn right
                    <Arrow />
                  </button>
                </div>
              </>
            )}
            {mode === "fallback" && <span className="label-text">Color preview</span>}
          </div>
        </div>

        <div className="tint-label min-w-0 border-2 border-ink lg:col-start-2 lg:row-span-2">
          <h2 className="tint-label__head">Room &amp; color controls</h2>
          <div className="grid gap-6 p-4 sm:p-6 max-lg:[&_:is(button,input,select,a)]:scroll-mt-[50svh] [@media(max-height:700px)]:[&_:is(button,input,select,a)]:scroll-mt-24">
            <label className="grid gap-3">
              <span className={headingClass}>Choose a room</span>
              <select className="input" value={inOverview ? "" : roomId} onChange={(e) => onRoom?.(e.target.value as RoomId)}>
                {inOverview && <option disabled value="">Choose a room</option>}
                {floorNames.map((name, index) => (
                  <optgroup label={name} key={name}>
                    {rooms
                      .filter((r) => r.floor === index)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {inOverview ? <p>Tap a room to paint it.</p> : (
              <>
                <fieldset className="min-w-0" role="radiogroup" aria-labelledby={radioName + "-parts"}>
                  <legend id={radioName + "-parts"} className={headingClass}>
                    Part to color
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {room.parts.map((p) => (
                      <label
                        key={p}
                        className="chip relative has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest"
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name={radioName}
                          value={p}
                          checked={p === part}
                          onChange={() => onPart?.(p)}
                        />
                        <span
                          className={dotClass}
                          style={{ backgroundColor: colors[colorKey(roomId, p)] }}
                          aria-hidden="true"
                        />
                        {partName(room, p)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="min-w-0">
                  <legend className={headingClass}>{partName(room, part)} colors</legend>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {swatches.map((s) => (
                      <button
                        type="button"
                        key={s.hex}
                        aria-label={s.name}
                        title={s.name}
                        aria-pressed={s.hex === currentHex}
                        style={{ backgroundColor: s.hex }}
                        className="swatch inline-grid place-content-center focus-visible:ring-4 focus-visible:ring-uniform"
                        onClick={() => onColor?.(s.hex)}
                      >
                        {s.hex === currentHex && (
                          <span
                            aria-hidden="true"
                            className="grid size-5 place-content-center rounded-full bg-paper text-sm font-bold text-ink"
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
                    <strong>{colorName(part, currentHex)}</strong>
                  </p>
                </fieldset>
              </>
            )}
            <div className="border-t-2 border-ink pt-5">
              <fieldset className="min-w-0">
                <legend className={headingClass}>{outside ? "Exterior schemes" : "Whole-home schemes"}</legend>
                {!outside && <p className="mt-2 text-muted">Applies to all 11 rooms.</p>}
                <div className="mt-3 grid gap-2">
                  {schemes.map((scheme) => (
                    <button
                      key={scheme.name}
                      type="button"
                      aria-pressed={activeScheme === scheme}
                      className="chip min-h-11 w-full justify-start rounded-sm px-3 py-2 text-left leading-tight hover:underline"
                      onClick={() => onScheme?.(scheme)}
                    >
                      <span className="flex shrink-0 -space-x-1" aria-hidden="true">
                        {samples.map((p) => (
                          <span key={p} className={dotClass} style={{ backgroundColor: scheme.colors[p] }} />
                        ))}
                      </span>
                      {scheme.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <a className="btn btn-primary whitespace-normal py-3 text-center" href="#quote" onClick={onQuote}>
              {roomId === exterior.id ? "Get a quote for the outside" : inOverview ? "Get a quote for the inside" : "Get a quote for this room"}
              <Arrow />
            </a>
            <button type="button" className="btn btn-secondary" onClick={onShare}>{copied ? "Link copied ✓" : "Share this design"}</button>
            {shareUrl && <input aria-label="Design link to copy" className="input w-full" readOnly value={shareUrl}
              ref={el => { if (el) { el.focus({ preventScroll: true }); el.select(); } }} />}
          </div>
        </div>
        <FloorPlan walking={walking} planRef={planRef} roomId={inOverview ? undefined : roomId} onRoom={onPlanRoom ?? onRoom} />
      </div>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        <span key={announcement === "Turn first" ? blockedSteps : 0}>{announcement}</span>
      </span>
    </section>
  );
}
