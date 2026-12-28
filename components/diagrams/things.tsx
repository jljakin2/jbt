import { Label } from "./kit";
import { during, easeOut, mix } from "./motion";

// Things from Jeff's life, each with an idea it acts out. Every one stands on
// `y` with its middle on `x`, is at most 126 wide and 100 tall, and plays as
// `p` goes from 0 to 1. At 1 it is the finished picture. What each one means
// is in .claude/skills/jbt-diagrams/SKILL.md.

export type ThingProps = { x: number; y: number; p: number };

/** Two decimals, so the server and the browser write the same number. */
const round = (n: number) => Math.round(n * 100) / 100;
const linear = (n: number) => n;
const point = (angle: number, radius: number) => `${round(Math.cos(angle) * radius)} ${round(Math.sin(angle) * radius)}`;

/** A tape measure pulled out to `value`, for how much. The blade is a bar on a chart. */
export function Tape({ x, y, p, length = 84, value = 84 }: ThingProps & { length?: number; value?: number }) {
  const out = round(length * p);
  return (
    <g transform={`translate(${x - 62} ${y})`}>
      <rect x={34} y={-13} width={out + 4} height={10} fill="var(--d-paper)" stroke="var(--d-outline)" strokeWidth={1.5} />
      {Array.from({ length: Math.floor(out / 7) }, (_, i) => (
        <path key={i} d={`M${round(38 + out - (i + 1) * 7)} -13v${i % 2 ? 6 : 3.500}`} stroke="var(--d-outline)" strokeWidth={1.5} />
      ))}
      <path d={`M${36 + out} -16V0`} stroke="var(--d-ink)" strokeWidth={4} />
      <rect y={-42} width={40} height={42} rx={9} fill="var(--d-yellow)" />
      <circle cx={20} cy={-23} r={11} fill="var(--d-screen)" />
      <circle cx={20} cy={-23} r={4} fill="var(--d-yellow)" />
      <g opacity={during(p, 0, 0.1)}>
        <Label x={38 + out} y={-24} anchor="end" strong mono>{Math.round(value * p)}</Label>
      </g>
    </g>
  );
}

/** A spirit level on a pivot, for a trade-off. The bubble always runs to the high end. */
export function Level({ x, y, p, from = -11 }: ThingProps & { from?: number }) {
  // It rocks past level once before it settles.
  const tilt = from * (1 - p) * Math.cos(p * Math.PI * 2.5);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -34L15 0H-15Z" fill="var(--d-ink)" />
      <g transform={`rotate(${round(tilt)} 0 -34)`}>
        <rect x={-62} y={-58} width={124} height={24} rx={4} fill="var(--d-blue)" />
        <rect x={-52} y={-51} width={18} height={10} rx={5} fill="var(--d-blue-deep)" />
        <rect x={34} y={-51} width={18} height={10} rx={5} fill="var(--d-blue-deep)" />
        <rect x={-21} y={-53} width={42} height={14} rx={7} fill="var(--d-mint)" />
        <circle cx={round(-tilt * 1.2)} cy={-46} r={5} fill="var(--d-white)" />
        <path d="M-7.500 -53V-39M7.500 -53V-39" stroke="var(--d-on-blue)" strokeWidth={1.5} />
      </g>
    </g>
  );
}

const TEETH = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  return `${point(a, 21)}L${point(a + 0.08, 26)}`;
}).join("L");

/** A saw taking the end off a board, for cutting scope. */
export function Saw({ x, y, p }: ThingProps) {
  const down = during(p, 0, 0.45) - during(p, 0.65, 0.35);
  const cut = during(p, 0.45, 0.25, easeOut);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-46 0L-40 -26L-34 0M-4 0L2 -26L8 0" stroke="var(--d-ink)" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={-62} y={-38} width={85} height={12} rx={1.5} fill="var(--d-amber)" />
      <g transform={`translate(${round(23 + cut * 6)} ${round(-38 + cut * 26)}) rotate(${round(cut * 4)})`}>
        <rect width={33} height={12} rx={1.5} fill="var(--d-amber)" />
      </g>
      <g transform={`translate(24 ${round(mix(-72, -40, down))}) rotate(${round(p * 1080)})`}>
        <path d={`M${TEETH}Z`} fill="var(--d-steel)" />
        <circle r={7} fill="var(--d-blue)" />
        <circle r={2.5} fill="var(--d-on-blue)" />
      </g>
    </g>
  );
}

/** A bar clamp closing on two blocks, for joining things and holding them there. */
export function Clamp({ x, y, p }: ThingProps) {
  const gap = round(15 * (1 - during(p, 0.15, 0.6)));
  const jaw = 24 + gap;
  return (
    <g transform={`translate(${x - 9} ${y})`}>
      <rect x={-46} y={-38} width={35} height={38} rx={3} fill="var(--d-blue)" />
      <rect x={-11 + gap} y={-38} width={35} height={38} rx={3} fill="var(--d-mint)" />
      <rect x={-56} y={-66} width={114} height={7} rx={2} fill="var(--d-steel)" />
      <path d="M-56 -70H-46V-12H-52Q-56 -12 -56 -16Z" fill="var(--d-ink)" />
      <path d={`M${jaw + 6} -70H${jaw + 18}V-14H${jaw + 6}Z`} fill="var(--d-ink)" />
      <rect x={jaw} y={-28} width={24} height={5} fill="var(--d-steel)" />
      <rect x={jaw} y={-33} width={4} height={15} rx={1} fill="var(--d-ink)" />
      <rect x={jaw + 20} y={-32} width={18} height={13} rx={4} fill="var(--d-coral)" />
    </g>
  );
}

/** The frame of a house, in the order it goes up. */
const TIMBERS = [
  "M-50 -3H50",
  "M-47 -3V-52",
  "M-16 -3V-52",
  "M16 -3V-52",
  "M47 -3V-52",
  "M-50 -55H50",
  "M-60 -52L0 -94",
  "M60 -52L0 -94",
  "M0 -55V-90",
];

/** A house frame going up a timber at a time, for work done in stages. */
export function HouseFrame({ x, y, p }: ThingProps) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth={6}>
      <path d={TIMBERS.join("")} stroke="var(--d-scribble)" strokeWidth={1.5} strokeDasharray="4 4" opacity={round(1 - during(p, 0.7, 0.3))} />
      {TIMBERS.map((d, i) => {
        const up = during(p, (i / TIMBERS.length) * 0.88, 0.12, easeOut);
        return up > 0 && <path key={d} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={round(1 - up)} stroke={i === TIMBERS.length - 1 ? "var(--d-blue)" : "var(--d-amber)"} />;
      })}
    </g>
  );
}

/** What is waiting in the cone, as [x, y, whether it is what gets through]. */
const GROUNDS: [number, number, boolean][] = [
  [-20, -88, false], [-7, -90, true], [6, -88, false], [19, -90, false],
  [-13, -79, false], [0, -80, false], [12, -79, true], [-5, -70, true], [6, -69, false],
];

/** A pour-over, for a filter: a lot goes in, and only the blue gets through. */
export function PourOver({ x, y, p }: ThingProps) {
  let next = 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34 -98H34L10 -56H-10Z" fill="var(--d-paper)" stroke="var(--d-outline)" strokeWidth={2} strokeLinejoin="round" />
      <path d="M33 -90Q48 -90 44 -78Q40 -70 24 -73" stroke="var(--d-outline)" strokeWidth={4} />
      <rect x={-25} y={-56} width={50} height={5} rx={2.5} fill="var(--d-outline)" />
      <path d="M-20 -46H20L25 -8Q25 -1 18 -1H-18Q-25 -1 -25 -8Z" fill="var(--d-paper)" stroke="var(--d-outline)" strokeWidth={2} strokeLinejoin="round" />
      {GROUNDS.map(([gx, gy, good]) => {
        const i = good ? next++ : 0;
        const fall = good ? during(p, 0.12 + i * 0.27, 0.3) : 0;
        const rest = -13 + i * 13;
        return (
          <circle
            key={`${gx} ${gy}`}
            cx={round(fall < 0.5 ? mix(gx, 0, fall * 2) : mix(0, rest, (fall - 0.5) * 2))}
            cy={round(mix(gy, -9, fall))}
            r={5}
            fill={good ? "var(--d-blue)" : "var(--d-scribble)"}
          />
        );
      })}
    </g>
  );
}

/** A boomerang that goes out and comes back, for feedback. */
export function Boomerang({ x, y, p }: ThingProps) {
  const at = (n: number) => `${round(-Math.cos(n * Math.PI * 2) * 48)} ${round(-46 - Math.sin(n * Math.PI * 2) * 30)}`;
  const flown = Array.from({ length: Math.floor(p * 40) + 1 }, (_, i) => at(i / 40));
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${flown.join("L")}L${at(p)}`} stroke="var(--d-ink-soft)" strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
      <path d="M-16 9L0 -8L16 9" transform={`translate(${at(p)}) rotate(${round(p * 1440 - 60)})`} stroke="var(--d-blue)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** A putt, for a target. `reach` is where the ball stops: 1 is in the hole, and less is short. */
export function Putt({ x, y, p, reach = 1 }: ThingProps & { reach?: number }) {
  const roll = during(p, 0, 0.75, easeOut);
  const drop = reach === 1 ? during(p, 0.6, 0.15) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M37 -4V-88" stroke="var(--d-ink)" strokeWidth={3} strokeLinecap="round" />
      <path d={`M38 -88Q52 ${round(-88 + Math.sin(p * 9) * 3)} 62 -78Q50 -72 38 -68Z`} fill="var(--d-coral)" />
      <circle cx={round(mix(-54, -54 + 91 * reach, roll))} cy={round(-22 + drop * 13)} r={6} fill="var(--d-white)" stroke="var(--d-screen)" strokeWidth={1.5} />
      <path d="M-62 -13Q-62 -16 -59 -16H28V-3H46V-16H59Q62 -16 62 -13V0H-62Z" fill="var(--d-mint)" />
    </g>
  );
}

const CONES = [-38, 0, 38];

/** A ball going over a row of cones, for getting past one thing after another. */
export function Cones({ x, y, p }: ThingProps) {
  const start = CONES[0] - 19;
  const bx = start + 114 * p;
  const height = Math.abs(Math.sin(((bx - start) / 38) * Math.PI)) * 36;
  return (
    <g transform={`translate(${x} ${y})`}>
      {CONES.map((cone) => (
        <g key={cone} transform={`translate(${cone} 0)`}>
          <path d="M-2.500 -27H2.500L9 -3H-9Z" fill="var(--d-coral)" />
          <path d="M-4.700 -18H4.700L6.300 -12H-6.300Z" fill="var(--d-white)" />
          <rect x={-10} y={-4} width={20} height={4} rx={1.5} fill="var(--d-coral)" />
        </g>
      ))}
      <g transform={`translate(${round(bx)} ${round(-9 - height)}) rotate(${round(p * 540)})`}>
        <circle r={8} fill="var(--d-white)" stroke="var(--d-screen)" strokeWidth={1.5} />
        <path d={`M${[0, 1, 2, 3, 4].map((i) => point((i / 5) * Math.PI * 2 - Math.PI / 2, 3.6)).join("L")}Z`} fill="var(--d-screen)" />
        <path d={[0, 1, 2, 3, 4].map((i) => `M${point((i / 5) * Math.PI * 2 - Math.PI / 2, 4)}L${point((i / 5) * Math.PI * 2 - Math.PI / 2, 7.5)}`).join("")} stroke="var(--d-screen)" strokeWidth={1.5} />
      </g>
    </g>
  );
}

/** A guitar and the note it played, for a signal and how it dies away. */
export function Guitar({ x, y, p }: ThingProps) {
  const heard = Math.floor(during(p, 0.05, 0.9, linear) * 78);
  const wave = Array.from({ length: heard + 1 }, (_, i) => `${-14 + i} ${round(-44 + Math.sin(i * 0.62) * 22 * Math.exp(-i / 30))}`);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-41 -62V-88" stroke="var(--d-ink)" strokeWidth={6} />
      <path d="M-46 -99H-36L-37.500 -86H-44.500Z" fill="var(--d-ink)" />
      <path d="M-41 -64C-29 -64 -26 -56 -28 -48C-30 -41 -20 -37 -20 -22C-20 -8 -28 0 -41 0C-54 0 -62 -8 -62 -22C-62 -37 -52 -41 -54 -48C-56 -56 -53 -64 -41 -64Z" fill="var(--d-amber)" />
      <circle cx={-41} cy={-38} r={7} fill="var(--d-screen)" />
      <rect x={-50} y={-16} width={18} height={4} rx={1} fill="var(--d-screen)" />
      <path d="M-43 -92V-14M-39 -92V-14" stroke="var(--d-paper)" strokeWidth={1} />
      {heard > 0 && <path d={`M${wave.join("L")}`} stroke="var(--d-blue)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
}

/** A lens closing down to a point, for focus. */
export function Aperture({ x, y, p }: ThingProps) {
  const R = 43;
  const hole = mix(33, 9, p);
  const turn = mix(0, 1, p);
  const corner = (i: number) => [Math.cos((i / 6) * Math.PI * 2 + turn) * hole, Math.sin((i / 6) * Math.PI * 2 + turn) * hole];
  // Each blade's edge is a side of the hole, carried on until it meets the ring.
  const edges = [0, 1, 2, 3, 4, 5].map((i) => {
    const [ax, ay] = corner(i);
    const [bx, by] = corner(i + 1);
    const [dx, dy] = [(bx - ax) / hole, (by - ay) / hole];
    const along = ax * dx + ay * dy;
    const reach = -along + Math.sqrt(along * along - hole * hole + R * R);
    return `M${round(ax)} ${round(ay)}L${round(ax + dx * reach)} ${round(ay + dy * reach)}`;
  });
  return (
    <g transform={`translate(${x} ${y - 50})`}>
      <circle r={50} fill="var(--d-steel)" />
      <circle r={R} fill="var(--d-screen)" />
      <path d={edges.join("")} stroke="var(--d-steel)" strokeWidth={1.5} />
      <path d={`M${[0, 1, 2, 3, 4, 5].map((i) => corner(i).map(round).join(" ")).join("L")}Z`} fill="var(--d-blue)" />
    </g>
  );
}

const LEAF = Array.from({ length: 14 }, (_, i) => point((i / 14) * Math.PI * 2 - Math.PI / 2, i % 2 ? 5 : 10)).join("L");

/** Its leaves as [x, y, turn], in the order they open. */
const LEAVES = [
  [-24, -52, 10], [27, -54, 40], [2, -66, 0], [-42, -58, 70], [44, -62, 20], [-13, -78, 30], [18, -80, 60],
  [-34, -74, 15], [36, -78, 5], [2, -90, 45], [-52, -46, 35], [54, -48, 25],
];

/** The Japanese maple coming into leaf, for slow growth. */
export function Maple({ x, y, p }: ThingProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3 0C-1 -18 -6 -28 -24 -50M-1 -20C4 -34 14 -42 28 -54M-2 -26C2 -44 0 -54 2 -72M-14 -39C-24 -46 -34 -48 -46 -50M12 -39C26 -44 36 -46 48 -52" stroke="var(--d-ink-soft)" strokeWidth={4} strokeLinecap="round" />
      <path d="M-10 0C-5 -4 -4 -10 -3 -20H2C2 -10 4 -4 9 0Z" fill="var(--d-ink-soft)" />
      {LEAVES.map(([lx, ly, turn], i) => {
        const open = during(p, (i / LEAVES.length) * 0.85, 0.15, easeOut);
        return open > 0 && <path key={i} d={`M${LEAF}Z`} transform={`translate(${lx} ${ly}) rotate(${turn}) scale(${round(0.6 + open * 0.75)})`} fill="var(--d-coral)" opacity={round(open)} />;
      })}
    </g>
  );
}
