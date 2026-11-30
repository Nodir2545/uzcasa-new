import { floorNames, interiors, planNames, type RoomId } from "@/lib/studio/catalog";

type Props = { roomId: RoomId; onRoom?: (room: RoomId) => void };

export function FloorPlan({ roomId, onRoom }: Props) {
  return (
    <section
      aria-label="Choose a room from the floor plan"
      className="min-w-0 self-start rounded-md border border-line bg-paper p-4 sm:p-5"
    >
      <h3 className="mb-4 font-display text-xl font-bold text-ink">Floor plan</h3>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-x-7 gap-y-5">
        {([1, 2] as const).map((floor) => (
          <figure className="min-w-0" key={floor}>
            <figcaption className="label-text mb-2">{floorNames[floor]}</figcaption>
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
            </svg>
          </figure>
        ))}
      </div>
    </section>
  );
}
