export type Ease = (progress: number) => number;

// CSS timing functions give y at a requested x. Invert the monotone x curve
// first. Bisecting also handles the flat endpoint tangents of the lift curve.
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Ease {
  function curve(t: number, a: number, b: number) {
    const s = 1 - t;
    return 3 * s * s * t * a + 3 * s * t * t * b + t * t * t;
  }
  return (x) => {
    if (x <= 0 || x >= 1) return Math.max(0, Math.min(1, x));
    let low = 0, high = 1;
    for (let i = 0; i < 16; i++) {
      const t = (low + high) / 2;
      if (curve(t, x1, x2) < x) low = t;
      else high = t;
    }
    return curve((low + high) / 2, y1, y2);
  };
}

export const flight = cubicBezier(0.65, 0, 0.35, 1);
export const easeOut = cubicBezier(0.23, 1, 0.32, 1);
export const lift = cubicBezier(0.55, 0, 1, 0.45);
export const turn: Ease = (t) => t * t * (3 - 2 * t);

export class Channel {
  from: number;
  to: number;
  value: number;
  start = 0;
  duration = 0;
  delay = 0;
  ease: Ease = flight;
  moving = false;
  private tangent = 0;
  private hermite = false;

  private sample(t: number) {
    if (!this.hermite) return this.from + (this.to - this.from) * this.ease(t);
    return this.from + (this.to - this.from) * turn(t) + this.tangent * this.duration * t * (1 - t) ** 2;
  }

  constructor(value: number) {
    this.from = this.to = this.value = value;
  }

  advance(time: number, immediate = false) {
    if (!this.moving) return this.value;
    const elapsed = time - this.start - this.delay;
    if (immediate || elapsed >= this.duration) {
      this.value = this.to;
      this.moving = false;
    } else if (elapsed > 0) {
      this.value = this.sample(elapsed / this.duration);
    }
    return this.value;
  }

  retarget(to: number, time: number, duration: number, ease: Ease, delay = 0) {
    this.advance(time);
    const elapsed = time - this.start - this.delay;
    const interrupted = this.moving && elapsed > 0;
    const velocity = interrupted
      ? (this.value - this.sample(Math.max(0, elapsed - 1) / this.duration)) / Math.min(1, elapsed)
      : 0;
    this.hermite = interrupted && delay === 0;
    this.tangent = velocity;
    this.from = this.value;
    this.to = to;
    this.start = time;
    this.duration = duration;
    this.delay = delay;
    this.ease = ease;
    this.moving = this.from !== to && duration > 0;
    if (!this.moving) this.value = to;
  }
}
