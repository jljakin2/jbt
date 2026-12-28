// Every diagram is a drawing of one moment: a pure function of `t`, in
// seconds. These turn a moment into how far along each move is.

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Strong ease-out, for what arrives. */
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 4);

/** Strong ease-in-out, for what travels. */
export const easeInOut = (p: number) =>
  p < 0.5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2;

/** How far a move that starts at `from` and takes `length` has got: 0 to 1. */
export const during = (
  t: number,
  from: number,
  length: number,
  ease = easeInOut,
) => ease(clamp((t - from) / length));

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** One stop on a journey: be at `x`, `y` at the moment `at`. */
export type Stop = { at: number; x: number; y: number };

/** Where something travelling between stops is. It rests where two agree. */
export function along(stops: Stop[], t: number) {
  const next = stops.findIndex((stop) => stop.at > t);
  if (next === 0) return { x: stops[0].x, y: stops[0].y };
  if (next === -1) {
    const { x, y } = stops[stops.length - 1];
    return { x, y };
  }
  const a = stops[next - 1];
  const b = stops[next];
  const p = during(t, a.at, b.at - a.at);
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) };
}
