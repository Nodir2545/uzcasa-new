import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { interiors } from "../lib/studio/catalog.ts";
import { Channel, cubicBezier, easeOut, flight } from "../lib/studio/motion.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./catalog" && context.parentURL?.endsWith("/studio/plan.ts")) return next("./catalog.ts", context);
    return next(specifier, context);
  },
});
const { roomAt, roomCentre, windowCentres } = await import("../lib/studio/plan.ts");

test("room picks respect both storeys and the opening above the stairs", () => {
  for (const room of interiors) {
    const { x, z } = roomCentre(room);
    assert.equal(roomAt(x, z, room.floor), room.id);
  }
  assert.equal(roomAt(1.45, -1.5, 2), undefined);
  assert.equal(roomAt(1.45, -1.5, 1), "stair");
  assert.equal(roomAt(1.45, -3.5, 2), "hall2");
  assert.equal(roomAt(1.45, 0, 2), "hall2");
  assert.equal(roomAt(6, 0, 1), undefined);
});

test("interior and exterior window centres follow the same perimeter rule", () => {
  const hall = interiors.find((room) => room.id === "hall2");
  assert.deepEqual(windowCentres(hall, "s"), [0.5]);
  assert.deepEqual(windowCentres({ ...hall, windows: ["w"] }, "w"), []);
  assert.deepEqual(windowCentres({ ...hall, bounds: [-5, 5, -4, 4], windows: ["w"] }, "w"), [-2, 2]);
});

test("CSS easing solves for time and reaches exact endpoints", () => {
  const linear = cubicBezier(0.1, 0.1, 0.9, 0.9);
  assert.ok(Math.abs(linear(0.2) - 0.2) < 0.0001);
  assert.ok(Math.abs(flight(0.5) - 0.5) < 0.0001);
  assert.equal(flight(0), 0);
  assert.equal(flight(1), 1);
});

test("a reversal starts at the displayed height, including during stagger and reduced motion", () => {
  const channel = new Channel(1);
  channel.retarget(0.1, 0, 420, easeOut, 180);
  assert.equal(channel.advance(179), 1);
  const halfway = channel.advance(270);
  assert.ok(halfway > 0.1 && halfway < 1);
  channel.retarget(1, 270, 520, easeOut, 26);
  assert.equal(channel.advance(290), halfway);
  assert.equal(channel.moving, true);
  assert.equal(channel.advance(816), 1);
  assert.equal(channel.moving, false);
  channel.retarget(0.1, 900, 420, easeOut, 180);
  assert.equal(channel.advance(901, true), 0.1);
  assert.equal(channel.moving, false);
});

test("retargeting an active turn carries the displayed angular velocity", () => {
  const angle = new Channel(0);
  angle.retarget(0.5, 0, 320, flight);
  const before = angle.advance(119);
  const atPress = angle.advance(120);
  angle.retarget(1, 120, 320, flight);
  const after = angle.advance(121);
  assert.ok(Math.abs((after - atPress) / (atPress - before) - 1) < 0.04);
  assert.equal(angle.advance(440), 1);
});

test("label placement rejects crossings from either tag's stem", async () => {
  const { stemBounds, tagConflict } = await import("../lib/studio/tag-placement.ts");
  const upper = { left: 10, right: 50, top: 10, bottom: 30 };
  const lower = { left: 20, right: 60, top: 40, bottom: 60 };
  const stem = stemBounds(upper, 35, 70);
  const short = stemBounds(lower, 70, 50);
  assert.ok(tagConflict(upper, stem, { label: lower, stem: short }));
  assert.ok(tagConflict(lower, short, { label: upper, stem }));
  assert.equal(tagConflict(upper, stemBounds(upper, 2, 20), { label: lower, stem: short }), false);
});
