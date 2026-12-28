import { Label, Mug, Rover } from "./kit";
import { during, easeOut } from "./motion";
import type { Scene } from "./types";

// Posts by the year in their `publishedAt`, counted from content/blog.
const YEARS = [
  { year: 2022, posts: 30 },
  { year: 2023, posts: 2 },
  { year: 2024, posts: 5 },
  { year: 2025, posts: 0 },
  { year: 2026, posts: 0 },
];
const COLOURS = ["var(--d-blue)", "var(--d-blue-deep)", "var(--d-blue-light)"];

const THICK = 7.5;
const START = 0.4;
const EVERY = 0.07;
const DROP = 0.35;

export const PostsPerYear: Scene = ({ t, tall, width, height }) => {
  const column = (width - (tall ? 24 : 52)) / YEARS.length;
  const book = column * 0.76;
  let landed = 0;

  return (
    <>
      {YEARS.map(({ year, posts }, i) => {
        const middle = (width - column * YEARS.length) / 2 + column * (i + 0.5);
        const first = landed;
        landed += posts;
        const falls = Array.from({ length: posts }, (_, n) => during(t, START + (first + n) * EVERY, DROP, easeOut));
        const settled = falls.filter((p) => p > 0.9).length;
        // The label rides up on the stack, or stands clear of what is there instead.
        const label = height - falls.reduce((sum, p) => sum + p, 0) * THICK - (posts ? 12 : 48);
        return (
          <g key={year}>
            {falls.map((p, n) => {
              // The same small unevenness every time, as a real stack has.
              const nudge = ((n * 37 + i * 11) % 7) - 3;
              const short = (n * 23) % 4;
              const latest = year === 2024 && n === posts - 1;
              return (
                <rect
                  key={n}
                  x={middle - book / 2 + nudge * 0.7 + short / 2}
                  y={height - (n + 1) * THICK - (1 - p) * 9}
                  width={book - short}
                  height={THICK - 0.8}
                  rx={1.2}
                  fill={latest ? "var(--d-yellow)" : COLOURS[(n * 5 + (n >> 2) + i) % COLOURS.length]}
                  opacity={p}
                />
              );
            })}
            <Label x={middle} y={label - 18} size={18} anchor="middle" strong mono>{settled}</Label>
            <Label x={middle} y={label} anchor="middle" soft mono>{year}</Label>
          </g>
        );
      })}
      <Mug x={(width - column * YEARS.length) / 2 + column * 3.5} y={height} />
      <Rover x={width - (width - column * YEARS.length) / 2 - column / 2} y={height} facing={-1} />
    </>
  );
};
