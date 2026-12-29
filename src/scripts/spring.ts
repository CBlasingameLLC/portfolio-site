// Shared motion for the two rings (index ring and magnification ring).
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** One number on a critically damped spring: it settles without overshoot. `draw` runs on every change. */
export function spring(start: number, draw: (pos: number) => void) {
  let pos = start, vel = 0, target = start, frame = 0, last = 0;
  const s = {
    /** Stiff while a finger holds the ring, softer when it is let go. */
    held: false,
    get pos() {
      return pos;
    },
    to(v: number) {
      target = v;
      if (reduced.matches) {
        pos = v;
        vel = 0;
        draw(pos);
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
  };
  function step(t: number) {
    const dt = Math.min(0.03, Math.max(0, (t - last) / 1000));
    last = t;
    const k = s.held ? 900 : 190;
    vel += (-k * (pos - target) - 2 * Math.sqrt(k) * vel) * dt;
    pos += vel * dt;
    if (!s.held && Math.abs(pos - target) < 0.0004 && Math.abs(vel) < 0.002) {
      pos = target;
      vel = 0;
      frame = 0;
    } else frame = requestAnimationFrame(step);
    draw(pos);
  }
  return s;
}

/** Detent feel: movement is slow near a whole number and quick between two of them. */
export function notch(v: number) {
  const n = Math.round(v), d = v - n;
  return n + (Math.sign(d) * Math.pow(Math.abs(d) * 2, 1.7)) / 2;
}
