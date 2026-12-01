import type { Ref } from "react";
import { floorNames, interiors, planNames, type RoomId } from "@/lib/studio/catalog";

type Props = { walking?: boolean; planRef?: Ref<HTMLElement>; roomId?: RoomId; onRoom?: (room: RoomId) => void };

export function FloorPlan({ roomId, onRoom, planRef, walking }: Props) {
  return (
    <section ref={planRef}
      aria-label={walking ? "Tap a room to walk there" : "Choose a room from the floor plan"}
      className="min-w-0 self-start rounded-md border border-line bg-paper p-4 sm:p-5"
    >
      <h3 className="mb-4 font-display text-xl font-bold text-ink">{walking ? "Tap a room to walk there" : "Floor plan"}</h3>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-x-7 gap-y-5">
        {([1, 2] as const).map((floor) => (
          <figure className="min-w-0" key={floor}>
            <figcaption className="label-text mb-2">{floorNames[floor]}</figcaption>
            <PlanDrawing floor={floor} roomId={roomId} onRoom={onRoom} />
          </figure>
        ))}
      </div>
    </section>
  );
}

export function PlanDrawing({ floor, roomId, onRoom, markerRef }: Props & {
  floor: 1 | 2;
  markerRef?: Ref<SVGGElement>;
}) {
  return (
    <svg
      viewBox="0 0 244 196"
      className="block w-full overflow-visible"
      role="group"
      aria-label={floorNames[floor]}
    >
      {interiors
        .filter((room) => room.floor === floor)
        .map((room) => {
          const [left, right, back, front] = room.bounds;
          const x = 2 + (left + 5) * 24,
            y = 2 + (back + 4) * 24;
          const w = (right - left) * 24,
            h = (front - back) * 24;
          const active = roomId === room.id;
          return (
            <g
              key={room.id}
              role="button"
              tabIndex={0}
              aria-label={room.name}
              aria-pressed={active}
              className="group cursor-pointer focus-visible:outline-none"
              onClick={() => onRoom?.(room.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onRoom?.(room.id);
                }
              }}
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                strokeWidth="2"
                className={`stroke-ink group-focus-visible:stroke-uniform group-focus-visible:stroke-[5px] ${active ? "fill-forest" : "fill-card group-hover:fill-uniform-2"}`}
              />
              <text
                transform={markerRef && (room.id === "stair" || room.id === "primary") ? `rotate(-90 ${x + w / 2} ${y + h / 2})` : undefined}
                x={x + w / 2}
                y={y + h / 2}
                dominantBaseline="central"
                textAnchor="middle"
                className={`pointer-events-none font-body text-[14px] font-bold ${active ? "fill-card" : "fill-ink"}`}
              >
                {planNames[room.id]}
              </text>
            </g>
          );
        })}
      <g ref={markerRef} data-walker={floor} visibility="hidden" aria-hidden="true" pointerEvents="none">
        <path d="M0 0 L-7 -12 Q0 -16 7 -12 Z" fill="var(--color-uniform)" stroke="var(--color-ink)" />
        <circle r="4" fill="var(--color-ink)" stroke="white" strokeWidth="2" />
      </g>
    </svg>
  );
}
