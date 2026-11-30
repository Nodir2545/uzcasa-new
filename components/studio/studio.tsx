"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  colorKey,
  colorName,
  exterior,
  initialColors,
  partName,
  roomById,
  rooms,
  schemeColors,
  type Part,
  type RoomId,
  type Scheme,
} from "@/lib/studio/catalog";
import { createStudioScene, type StudioScene } from "@/lib/studio/scene";
import { StudioView } from "./studio-view";

export default function Studio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<StudioScene | null>(null);
  const [roomId, setRoomId] = useState<RoomId>(exterior.id);
  const [parts, setParts] = useState<Partial<Record<RoomId, Part>>>({});
  const [colors, setColors] = useState(initialColors);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [announcement, announce] = useState("");
  const room = roomById[roomId];
  const part = parts[roomId] ?? room.parts[0];

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    function unavailable() {
      setFallback(true);
      announce("3D view unavailable. Room colors and quote requests are available below.");
    }
    try {
      scene.current = createStudioScene(element, { onReady: () => setReady(true), onUnavailable: unavailable });
      if (!scene.current) unavailable();
    } catch {
      unavailable();
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!scene.current || fallback) return;
    scene.current.setView(roomId);
    for (const r of rooms) {
      for (const p of r.parts) scene.current.setColor(p, colors[colorKey(r.id, p)], r.id);
    }
  }, [roomId, colors, fallback]);

  function selectRoom(id: RoomId) {
    const next = roomById[id];
    setRoomId(id);
    const selected = parts[id] ?? next.parts[0];
    announce(`${next.name}. ${partName(next, selected)}, ${colorName(selected, colors[colorKey(id, selected)])}.`);
  }
  function selectPart(p: Part) {
    setParts((previous) => ({ ...previous, [roomId]: p }));
    announce(`${partName(room, p)}, ${colorName(p, colors[colorKey(roomId, p)])}.`);
  }
  function selectColor(hex: string) {
    setColors((previous) => ({ ...previous, [colorKey(roomId, part)]: hex }));
    announce(`${room.name}, ${partName(room, part).toLowerCase()} now ${colorName(part, hex)}.`);
  }
  function applyScheme(scheme: Scheme) {
    const outside = room.floor === 0;
    setColors((previous) => ({ ...previous, ...schemeColors(scheme, outside) }));
    announce(`${scheme.name} applied to ${outside ? "the exterior" : "all 11 interior rooms"}.`);
  }
  function prefillQuote(event?: MouseEvent<HTMLAnchorElement>) {
    event?.preventDefault();
    const summary = room.parts
      .map((p) => {
        const hex = colors[colorKey(roomId, p)];
        return `${partName(room, p).toLowerCase()} ${colorName(p, hex)} (${hex.toUpperCase()})`;
      })
      .join(", ");
    const detail = {
      service: room.floor === 0 ? "exterior-painting" : "interior-painting",
      message: `3D studio: ${room.name} — ${summary}`,
      source: "studio",
    };
    try {
      window.sessionStorage.setItem("uzcasa:quote-prefill", JSON.stringify(detail));
    } catch {
      /* The mount-time listener can still accept the event when storage is restricted. */
    }
    window.dispatchEvent(new CustomEvent("uzcasa:quote-prefill", { detail }));
    const quote = document.getElementById("quote");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    quote?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    const heading = quote?.querySelector<HTMLElement>("h2");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }

  return (
    <StudioView
      mode={fallback ? "fallback" : "model"}
      ready={ready}
      canvasRef={canvas}
      roomId={roomId}
      part={part}
      colors={colors}
      announcement={announcement}
      onRoom={selectRoom}
      onPart={selectPart}
      onColor={selectColor}
      onScheme={applyScheme}
      onTurn={(degrees) => scene.current?.rotateBy(degrees)}
      onQuote={prefillQuote}
    />
  );
}
