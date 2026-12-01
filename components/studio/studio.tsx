"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, type MouseEvent } from "react";
import {
  colorKey,
  colorName,
  exterior,
  initialColors,
  interiors,
  type InteriorId,
  partName,
  roomById,
  rooms,
  schemeColors,
  type Part,
  type RoomId,
  type Scheme,
} from "@/lib/studio/catalog";
import { createStudioScene, type StudioScene } from "@/lib/studio/scene";
import { decodeDesign, encodeDesign, type Design } from "@/lib/studio/design-link";
import type { Floor, HouseView } from "@/lib/studio/plan";
import { StudioView } from "./studio-view";

export default function Studio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<StudioScene | null>(null);
  const [roomId, setRoomId] = useState<RoomId>(exterior.id);
  const [overview, setOverview] = useState<null | "all" | Floor>(null);
  const [walking, setWalking] = useState(false);
  const [hint, showHint] = useState(false);
  const hintTimer = useRef(0), copyTimer = useRef(0);
  const [destination, setDestination] = useState("");
  const [blockedSteps, setBlockedSteps] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [canvasKey, replaceCanvas] = useState(0);
  const recovery = useRef<Design | undefined>(undefined);
  const miniMarkers = useRef<Partial<Record<Floor, SVGGElement | null>>>({});
  const attachMarker = useCallback((floor: Floor, marker: SVGGElement | null) => {
    miniMarkers.current[floor] = marker;
    scene.current?.attachMap(floor, marker, true);
  }, []);
  const plan = useRef<HTMLElement>(null);
  const tagLayer = useRef<HTMLDivElement>(null);
  const [parts, setParts] = useState<Partial<Record<RoomId, Part>>>({});
  const [colors, setColors] = useState(initialColors);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [announcement, announce] = useState("");
  const room = roomById[roomId];
  const part = parts[roomId] ?? room.parts[0];

  const handlePick = useEffectEvent((target: InteriorId | "inside") => {
    if (target === "inside") selectView("all");
    else selectRoom(target);
  });

  const showWalk = useEffectEvent((id: InteriorId) => {
    setBlockedSteps(0);
    setWalking(true);
    setOverview(null);
    setRoomId(id);
    window.clearTimeout(hintTimer.current);
    showHint(true);
    announce(`Now in the ${roomById[id].name.toLowerCase()}.`);
  });
  function leaveWalk() {
    const view = scene.current?.getState().view;
    if (view?.kind === "walk") selectRoom(view.roomId);
    if (document.activeElement?.matches(":focus-visible")) canvas.current?.focus({ preventScroll: true });
  }
  const handleLeave = useEffectEvent(leaveWalk);

  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
    window.clearTimeout(hintTimer.current);
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    function unavailable() {
      scene.current = null;
      setFallback(true);
      setWalking(false);
      showHint(false);
      announce("3D view unavailable. Room colors and quote requests are available below.");
    }
    function applyDesign(design: Design) {
      setDestination("");
      setColors(design.colors);
      const view = design.view;
      setOverview(view.kind === "house" ? view.floor : null);
      setWalking(false);
      showHint(false);
      setRoomId("roomId" in view ? view.roomId : view.kind === "house"
        ? interiors.find(r => view.floor === "all" || r.floor === view.floor)!.id : "facade");
      scene.current?.restore(design);
    }
    function readHash() {
      const design = decodeDesign(window.location.hash);
      if (design) applyDesign(design);
    }
    window.addEventListener("hashchange", readHash);
    const design = recovery.current ?? decodeDesign(window.location.hash);
    recovery.current = undefined;
    try {
      scene.current = createStudioScene(element, { onReady: () => setReady(true), onUnavailable: unavailable, onPick: handlePick,
        controls: () => element.parentElement?.querySelectorAll("[data-studio-control]") ?? [],
        onContextLost: () => {
          if (canvasKey) { scene.current?.dispose(); unavailable(); return; }
          recovery.current = scene.current?.getState();
          scene.current?.dispose();
          scene.current = null;
          setReady(false);
          replaceCanvas(1);
        },
        onWalk: showWalk, onLeave: handleLeave,
        onBlocked: () => { setBlockedSteps(count => count + 1); announce("Turn first"); },
        onRoute: id => {
          const message = id ? `Walking to ${roomById[id].name}…` : "";
          setDestination(message);
          if (message) announce(message);
        },
        onMove: () => { window.clearTimeout(hintTimer.current); showHint(false); },
        onRest: () => { window.clearTimeout(hintTimer.current); hintTimer.current = window.setTimeout(() => showHint(true), 8000); },
        onRoomChange: id => { setRoomId(id); announce(`Now in the ${roomById[id].name.toLowerCase()}.`); },
      });
      const tags: Partial<Record<InteriorId, HTMLElement>> = {};
      tagLayer.current?.querySelectorAll<HTMLButtonElement>("[data-room]").forEach((tag) => {
        tags[tag.dataset.room as InteriorId] = tag;
      });
      scene.current?.attachTags(tags);
      for (const floor of [1, 2] as const) {
        scene.current?.attachMap(floor, miniMarkers.current[floor] ?? null, true);
        scene.current?.attachMap(floor,plan.current?.querySelector(`[data-walker="${floor}"]`) ?? null);
      }
      if (design) applyDesign(design);
      if (!scene.current) unavailable();
    } catch {
      if (design && !scene.current) applyDesign(design);
      unavailable();
    }
    return () => {
      window.removeEventListener("hashchange", readHash);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [canvasKey]);

  useEffect(() => {
    const model = scene.current;
    if (!model || fallback || !ready) return;
    for (const r of rooms) {
      for (const p of r.parts) model.setColor(p, colors[colorKey(r.id, p)], r.id);
    }
  }, [colors, fallback, ready]);

  function selectRoom(id: RoomId) {
    const next = roomById[id];
    if (tagLayer.current?.contains(document.activeElement) && document.activeElement?.matches(":focus-visible")) canvas.current?.focus({ preventScroll: true });
    setWalking(false);
    showHint(false);
    setOverview(null);
    setRoomId(id);
    scene.current?.setView(id === "facade" ? { kind: "outside" } : { kind: "room", roomId: id });
    const selected = parts[id] ?? next.parts[0];
    announce(`${next.name}. ${partName(next, selected)}, ${colorName(selected, colors[colorKey(id, selected)])}.`);
  }
  function selectView(choice: "outside" | "all" | Floor) {
    if (choice === "outside") {
      selectRoom("facade");
      return;
    }
    if (room.floor === 0 || (choice !== "all" && room.floor !== choice)) {
      setRoomId(interiors.find((r) => choice === "all" || r.floor === choice)!.id);
    }
    setWalking(false);
    showHint(false);
    scene.current?.setView({ kind: "house", floor: choice });
    setOverview(choice);
    announce(choice === "all" ? "Inside the whole house, both floors. Tap a room to paint it."
      : `Inside the ${choice === 1 ? "first" : "second"} floor. Tap a room to paint it.`);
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
  function designUrl() {
    const view: HouseView = overview !== null ? { kind: "house", floor: overview } : roomId === "facade" ? { kind: "outside" } : { kind: "room", roomId };
    const state = scene.current?.getState() ?? { view, angle: 0.5 };
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = encodeDesign({ ...state, colors });
    return url.href;
  }
  async function share() {
    const url = designUrl();
    setShareUrl("");
    try {
      if (navigator.share) await navigator.share({ title: "My UZCASA color design", url });
      else {
        await navigator.clipboard.writeText(url);
        window.clearTimeout(copyTimer.current);
        setCopied(true);
        announce("Link copied ✓");
        copyTimer.current = window.setTimeout(() => setCopied(false), 2500);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) { setCopied(false); setShareUrl(url); announce("Select and copy the design link."); }
    }
  }
  function prefillQuote(event?: MouseEvent<HTMLAnchorElement>) {
    event?.preventDefault();
    const summary = room.parts
      .map((p) => {
        const hex = colors[colorKey(roomId, p)];
        return `${partName(room, p).toLowerCase()} ${colorName(p, hex)} (${hex.toUpperCase()})`;
      })
      .join(", ");
    const inside = overview !== null;
    const detail = {
      service: room.floor === 0 ? "exterior-painting" : "interior-painting",
      message: inside ? "3D studio: Whole house interior — " + interiors.map((r) => {
        const hex = colors[colorKey(r.id, "walls")];
        return `${r.name} walls: ${colorName("walls", hex)} (${hex.toUpperCase()})`;
      }).join(", ") : `3D studio: ${room.name} — ${summary}`,
      source: "studio",
    };
    detail.message += "\nDesign link: " + designUrl();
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

  function chooseRoom(id: RoomId) {
    if (walking && id !== "facade") scene.current?.walkToRoom(id);
    else selectRoom(id);
  }
  return (
    <StudioView
      mode={fallback ? "fallback" : "model"}
      ready={ready}
      canvasRef={canvas} canvasKey={canvasKey} onMarker={attachMarker} copied={copied} shareUrl={shareUrl}
      onStep={() => scene.current?.stepForward()}
      roomId={roomId}
      overview={overview}
      tagLayerRef={tagLayer}
      onView={selectView}
      walking={walking}
      walkHint={hint} destination={destination} blockedSteps={blockedSteps}
      planRef={plan}
      onWalk={() => {
        if (roomId === "facade") return;
        scene.current?.setView({ kind: "walk", roomId });
        if (document.activeElement?.matches(":focus-visible")) canvas.current?.focus({ preventScroll: true });
      }}
      onLeave={leaveWalk}
      onStairs={() => scene.current?.stairs()}
      onPlanRoom={chooseRoom}
      onShare={share}
      part={part}
      colors={colors}
      announcement={announcement}
      onRoom={chooseRoom}
      onPart={selectPart}
      onColor={selectColor}
      onScheme={applyScheme}
      onTurn={(degrees) => scene.current?.rotateBy(degrees)}
      onQuote={prefillQuote}
    />
  );
}
