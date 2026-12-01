import { useId, type Ref } from "react";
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
import { FloorPlan } from "./floor-plan";

type Props = {
  ready?: boolean;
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
  onQuote?: () => void;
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

// The poster uses the same responsive markup and default selections as the live
// editor, so its intrinsic height also matches at large text sizes and narrow widths.
export function StudioView({
  roomId = exterior.id,
  part = "siding",
  colors = posterColors,
  mode = "poster",
  ready = false,
  canvasRef,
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
              {room.name}
            </h2>
            <span className="hidden lg:inline">{floorNames[room.floor]}</span>
          </header>
          <div className="relative min-h-0 flex-1 border-b-2 border-ink bg-linear-to-b from-forest/10 via-paper to-forest/5 max-lg:border-b-0 lg:h-[clamp(20rem,56vw,34rem)] lg:flex-none [@media(max-height:700px)]:aspect-[4/3] [@media(max-height:700px)]:flex-none">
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
                ref={canvasRef}
                tabIndex={0}
                role="img"
                aria-label={`3D model: ${room.name}, ${summary}`}
                aria-describedby={radioName + "-hint"}
                className="block size-full touch-pan-y cursor-grab active:cursor-grabbing focus-visible:-outline-offset-4"
              />
            ) : null}
            {mode !== "fallback" && !ready && (
              <Image src={poster} alt="" fill unoptimized className="pointer-events-none object-contain" />
            )}
            {/* on phones the turn buttons sit on the view itself, so the house gets the height */}
            {mode !== "fallback" && (
              <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-between lg:hidden">
                <button
                  type="button"
                  aria-label="Turn left"
                  className="btn btn-secondary btn-sm pointer-events-auto size-11 rounded-full !bg-card !p-0 shadow-[0_2px_6px_rgb(20_22_23/0.25)]"
                  onClick={() => onTurn?.(-15)}
                >
                  <Arrow left />
                </button>
                <button
                  type="button"
                  aria-label="Turn right"
                  className="btn btn-secondary btn-sm pointer-events-auto size-11 rounded-full !bg-card !p-0 shadow-[0_2px_6px_rgb(20_22_23/0.25)]"
                  onClick={() => onTurn?.(15)}
                >
                  <Arrow />
                </button>
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-2 py-1.5 max-lg:hidden lg:justify-between lg:px-5 lg:py-3">
            {mode !== "fallback" && (
              <>
                <span id={radioName + "-hint"} className="sr-only text-muted lg:not-sr-only">
                  Drag sideways to turn.
                </span>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-secondary btn-sm max-sm:gap-1 max-sm:px-2" onClick={() => onTurn?.(-15)}>
                    <Arrow left />
                    Turn left
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm max-sm:gap-1 max-sm:px-2" onClick={() => onTurn?.(15)}>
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
              <select className="input" value={roomId} onChange={(e) => onRoom?.(e.target.value as RoomId)}>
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
              {roomId === exterior.id ? "Get a quote for the outside" : "Get a quote for this room"}
              <Arrow />
            </a>
          </div>
        </div>
        <FloorPlan roomId={roomId} onRoom={onRoom} />
      </div>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </section>
  );
}
