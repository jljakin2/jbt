import { Label, Line, Rover, Sheet, Typewriter } from "./kit";
import { along, during, easeOut, mix } from "./motion";
import type { Scene } from "./types";

const STEPS = [
  { name: "Ideas", note: "Catch everything" },
  { name: "Gather", note: "Pull what fits" },
  { name: "Arrange", note: "Find the order" },
  { name: "Write", note: "Finish one piece" },
];
const SHEET = { width: 128, height: 128 };

/** A note is a box on its sheet: x, y, width, height. */
type Box = [number, number, number, number];

/** The notes that make it, with where each sits at every step. The first is the idea the piece is about. */
const KEPT: { colour: string; at: [Box, Box, Box, Box] }[] = [
  { colour: "var(--d-blue)", at: [[52, 66, 24, 17], [40, 50, 24, 17], [14, 34, 24, 17], [14, 36, 74, 8]] },
  { colour: "var(--d-coral)", at: [[14, 38, 24, 17], [68, 46, 24, 17], [14, 56, 24, 17], [14, 53, 100, 5]] },
  { colour: "var(--d-mint)", at: [[92, 82, 24, 17], [36, 74, 24, 17], [14, 78, 24, 17], [14, 73, 100, 5]] },
  { colour: "var(--d-yellow)", at: [[18, 98, 24, 17], [66, 70, 24, 17], [14, 100, 24, 17], [14, 93, 100, 5]] },
];
/** The ones that stay behind. */
const LEFT: Box[] = [[88, 34, 24, 17], [54, 104, 24, 17], [14, 68, 24, 17]];
const LINKS = "M64 74L26 46M64 74L104 90M64 74L30 106";

const FIRST_MOVE = 1.2;
const EVERY = 2.3;
const FLIGHT = 0.9;
const STAGGER = 0.09;
const CLEAR = 9.7;
const moveAt = (step: number) => FIRST_MOVE + (step - 1) * EVERY;

export const FourSteps: Scene = ({ t, tall, width, height }) => {
  const sheetAt = (i: number) =>
    tall
      ? { x: 34 + (i % 2) * 144, y: 14 + Math.floor(i / 2) * 166 }
      : { x: 27 + i * 146, y: 18 };
  const clearing = 1 - during(t, CLEAR, 0.5);
  const goingHome = t > CLEAR;
  const stops = STEPS.map((_, i) => tall ? 50 + i * 66 : Math.min(sheetAt(i).x + SHEET.width / 2, 506));
  const rover = along(
    [
      { at: 0, x: stops[0], y: height },
      ...[1, 2, 3].flatMap((i) => [
        { at: moveAt(i), x: stops[i - 1], y: height },
        { at: moveAt(i) + FLIGHT + 0.3, x: stops[i], y: height },
      ]),
      { at: CLEAR + 0.2, x: stops[3], y: height },
      { at: CLEAR + 1.8, x: stops[0], y: height },
    ],
    t,
  );
  const facing = goingHome ? mix(1, -1, during(t, CLEAR, 0.25) - during(t, CLEAR + 1.8, 0.25)) : 1;

  return (
    <>
      {STEPS.map((step, i) => {
        const at = sheetAt(i);
        return (
          <g key={step.name}>
            <Sheet {...at} {...SHEET} title={step.name}>
              {i === 0 && (
                <>
                  <path d={LINKS} stroke="var(--d-cord)" strokeWidth={1.5} />
                  {LEFT.map(([x, y, w, h]) => (
                    <rect key={`${x} ${y}`} x={x} y={y} width={w} height={h} rx={3} fill="var(--d-scribble)" />
                  ))}
                </>
              )}
              {i > 0 &&
                KEPT.map(({ at: boxes }, n) => {
                  const [x, y, w, h] = boxes[i];
                  const landed = t >= moveAt(i) + n * STAGGER + FLIGHT;
                  if (landed && clearing === 1) return null;
                  return (
                    <rect key={n} x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx={3} stroke="var(--d-scribble)" strokeDasharray="3 3" />
                  );
                })}
              {i === 2 &&
                KEPT.map(({ at: boxes }, n) => (
                  <g key={n} opacity={during(t, moveAt(2) + FLIGHT + n * 0.06, 0.4, easeOut) * clearing}>
                    <Line x={46} y={boxes[2][1] + 6} width={[66, 52, 60, 44][n]} />
                  </g>
                ))}
              {i === 3 &&
                [1, 2, 3].map((n) => (
                  <g key={n} opacity={during(t, moveAt(3) + FLIGHT + n * 0.12, 0.4, easeOut) * clearing}>
                    <Line x={14} y={KEPT[n].at[3][1] + 9} width={[0, 84, 92, 58][n]} />
                  </g>
                ))}
            </Sheet>
            <Label x={at.x + SHEET.width / 2} y={at.y + SHEET.height + 21} anchor="middle" soft>
              {step.note}
            </Label>
          </g>
        );
      })}
      {/* The notes themselves, over every sheet, since they fly from one to the next. */}
      {KEPT.map(({ colour, at }, n) =>
        STEPS.map((step, i) => {
          const home = sheetAt(i);
          const [x, y, w, h] = at[i];
          if (i === 0) {
            return <rect key={step.name} x={home.x + x} y={home.y + y} width={w} height={h} rx={3} fill={colour} />;
          }
          const p = during(t, moveAt(i) + n * STAGGER, FLIGHT);
          if (p === 0 || clearing === 0) return null;
          const from = sheetAt(i - 1);
          const [fx, fy, fw, fh] = at[i - 1];
          const lift = Math.sin(p * Math.PI) * 14;
          return (
            <rect
              key={step.name}
              x={mix(from.x + fx, home.x + x, p)}
              y={mix(from.y + fy, home.y + y, p) - lift}
              width={mix(fw, w, p)}
              height={mix(fh, h, p)}
              rx={mix(3, i === 3 ? 2.5 : 3, p)}
              fill={colour}
              opacity={clearing}
            />
          );
        }),
      )}
      <Typewriter x={width - 62} y={height} />
      <Rover {...rover} facing={facing} />
    </>
  );
};
