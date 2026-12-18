// Outlines that change from one drawing into another. Each drawing of a shape
// is walked into the same number of points, the two walks are lined up, and
// any state between them is the points part-way from one to the other.

type Point = [x: number, y: number];

const n = (v: number) => String(Math.round(v * 100) / 100);

/** Points along each curve of a path, which may use M, L, H, V, C and Z. */
function trace(d: string): Point[] {
  const tokens = d.match(/[MLHVCZ]|-?\d*\.?\d+/g) ?? [];
  const points: Point[] = [];
  let at: Point = [0, 0];
  let i = 0;
  const number = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "M" || command === "L") {
      at = [number(), number()];
      points.push(at);
    } else if (command === "H") {
      at = [number(), at[1]];
      points.push(at);
    } else if (command === "V") {
      at = [at[0], number()];
      points.push(at);
    } else if (command === "C") {
      // A run of curves can follow one C.
      while (i < tokens.length && !/[A-Z]/.test(tokens[i])) {
        const [x0, y0] = at;
        const c = [number(), number(), number(), number(), number(), number()];
        for (let step = 1; step <= 10; step++) {
          const u = step / 10;
          const v = 1 - u;
          points.push([
            v * v * v * x0 +
              3 * v * v * u * c[0] +
              3 * v * u * u * c[2] +
              u * u * u * c[4],
            v * v * v * y0 +
              3 * v * v * u * c[1] +
              3 * v * u * u * c[3] +
              u * u * u * c[5],
          ]);
        }
        at = [c[4], c[5]];
      }
    }
  }
  return points;
}

/** The closed outline through `points`, as `count` evenly spaced points. */
function walk(points: Point[], count: number): Point[] {
  const closed = [...points, points[0]];
  const lengths = closed
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - closed[i][0], y - closed[i][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const walked: Point[] = [];
  let segment = 0;
  let before = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (segment < lengths.length - 1 && before + lengths[segment] < target) {
      before += lengths[segment];
      segment += 1;
    }
    const along = lengths[segment] ? (target - before) / lengths[segment] : 0;
    const [x0, y0] = closed[segment];
    const [x1, y1] = closed[segment + 1];
    walked.push([x0 + (x1 - x0) * along, y0 + (y1 - y0) * along]);
  }
  return walked;
}

const area = (points: Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    return sum + x * nextY - nextX * y;
  }, 0);

/** `to`, walked the same way round as `from` and started nearest its start. */
function lineUp(from: Point[], to: Point[]): Point[] {
  const same = area(from) * area(to) >= 0 ? to : [...to].reverse();
  let best = 0;
  let least = Infinity;
  for (let shift = 0; shift < same.length; shift++) {
    let apart = 0;
    for (let i = 0; i < from.length; i++) {
      const [x, y] = same[(i + shift) % same.length];
      apart += (x - from[i][0]) ** 2 + (y - from[i][1]) ** 2;
    }
    if (apart < least) {
      least = apart;
      best = shift;
    }
  }
  return from.map((_, i) => same[(i + best) % same.length]);
}

// A smooth outline that touches the middle of each side of the polygon and
// is pulled toward each of its corners.
function outline(points: Point[]) {
  const middle = (a: Point, b: Point) =>
    `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`;
  const last = points[points.length - 1];
  return `M${middle(last, points[0])}${points
    .map(
      (point, i) =>
        `Q${n(point[0])} ${n(point[1])} ${middle(point, points[(i + 1) % points.length])}`,
    )
    .join("")}Z`;
}

export type Morph = (by: number, way: 1 | -1) => string;

/**
 * A shape drawn square on that becomes `turned` as she turns to face +x, and
 * `away` as she turns to face -x: the mirror of `turned` unless given.
 */
export function morph(
  square: string,
  turned: string,
  { away, points = 72 }: { away?: string; points?: number } = {},
): Morph {
  const from = walk(trace(square), points);
  const mirrored = (shape: Point[]) => shape.map(([x, y]): Point => [-x, y]);
  const toward = lineUp(from, walk(trace(turned), points));
  const back = lineUp(
    from,
    away ? walk(trace(away), points) : mirrored(walk(trace(turned), points)),
  );
  const ends = {
    square: outline(from),
    toward: outline(toward),
    back: outline(back),
  };
  return (by, way) => {
    if (by <= 0) return ends.square;
    if (by >= 1) return way > 0 ? ends.toward : ends.back;
    const to = way > 0 ? toward : back;
    return outline(
      from.map(([x, y], i): Point => [
        x + (to[i][0] - x) * by,
        y + (to[i][1] - y) * by,
      ]),
    );
  };
}

/** The same shape with each of its points put somewhere else. */
export function redraw(d: string, place: (x: number, y: number) => Point) {
  return `M${trace(d)
    .map(([x, y]) => place(x, y).map(n).join(" "))
    .join("L")}Z`;
}

/** The same shape with every x on the other side. */
export const mirror = (d: string) => redraw(d, (x, y) => [-x, y]);
