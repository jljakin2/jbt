import { RoverArt } from "../hero-scene/backdrop/rover-art";
import { JeffFace } from "../hero-scene/jeff-face";

// The things a diagram is built from. All of them come from the room on the
// homepage or from the logo. See .claude/skills/jbt-diagrams/SKILL.md for what
// each one means.

type SheetProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  title?: string;
  /** 0 to 1: how strongly it is the one being looked at. */
  active?: number;
  children?: React.ReactNode;
};

/** A sheet of paper on the wall: a step, a thing, a place. Children are drawn from its top left corner. */
export function Sheet({ x, y, width, height, title, active = 0, children }: SheetProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y={3} width={width} height={height} rx={6} fill="var(--d-paper-edge)" />
      <rect width={width} height={height} rx={6} fill="var(--d-paper)" />
      {active > 0 && (
        <rect x={1} y={1} width={width - 2} height={height - 2} rx={5} stroke="var(--d-blue)" strokeWidth={2} opacity={active} />
      )}
      {title && (
        <Label x={10} y={21} strong>
          {title}
        </Label>
      )}
      {children}
    </g>
  );
}

type LabelProps = {
  x: number;
  y: number;
  size?: number;
  anchor?: "start" | "middle" | "end";
  strong?: boolean;
  soft?: boolean;
  children: React.ReactNode;
};

export function Label({ x, y, size = 13, anchor = "start", strong, soft, children }: LabelProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={strong ? 650 : 450}
      textAnchor={anchor}
      fill={soft ? "var(--d-ink-soft)" : "var(--d-ink)"}
    >
      {children}
    </text>
  );
}

/** A line of writing nobody has to read. */
export function Line({ x, y, width, blue }: { x: number; y: number; width: number; blue?: boolean }) {
  return <rect x={x} y={y} width={width} height={5} rx={2.5} fill={blue ? "var(--d-blue)" : "var(--d-scribble)"} />;
}

/** A shelf of the bookcase: the ground anything on the wall stands or drives on. */
export function Shelf({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <>
      <rect x={x} y={y} width={width} height={6} rx={1.5} fill="var(--d-shelf)" />
      <rect x={x + 2} y={y + 6} width={width - 4} height={3} fill="var(--d-shelf-edge)" />
    </>
  );
}

type RoverProps = {
  /** The middle of its wheelbase. */
  x: number;
  /** The ground it stands on. */
  y: number;
  /** 1 faces right, -1 left, and between the two it is turning round. */
  facing?: number;
  /** Whether it has the blue sheet on its deck. */
  loaded?: boolean;
};

const ROVER_SCALE = 1.3;

/** The rover carries whatever moves through a picture. Nothing else drives. */
export function Rover({ x, y, facing = 1, loaded }: RoverProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * ROVER_SCALE} ${ROVER_SCALE}) translate(-15.5 0)`}>
      {loaded && (
        <g transform="translate(8 -30)">
          <rect width={12} height={14} rx={1.5} fill="var(--d-blue)" />
          <path d="M2.500 4H9.500M2.500 7H9.500M2.500 10H6.500" stroke="var(--d-on-blue)" strokeWidth={1.2} strokeLinecap="round" />
        </g>
      )}
      <RoverArt />
    </g>
  );
}

/** Jeff, from the chest up, standing at `y`. Width is about 92 at scale 1. */
export function Jeff({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * 0.62}) translate(-246 -204)`}>
      <path d="M172 204C172 176 190 168 220 158L246 180L272 158C302 168 320 176 320 204Z" fill="var(--hero-ink)" />
      <path d="M270.500 121L272 158L246 180L220 158L226.500 114Z" fill="var(--hero-skin)" />
      <JeffFace />
      <circle cx={260.8} cy={81.7} r={3.2} fill="var(--hero-eye)" />
      <circle cx={230} cy={81.7} r={3.2} fill="var(--hero-eye)" />
    </g>
  );
}

/** A tick that draws itself as `p` goes from 0 to 1, in a box that is always there. */
export function Check({ x, y, p }: { x: number; y: number; p: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0.75} y={0.75} width={10.5} height={10.5} rx={3} stroke="var(--d-ink-soft)" strokeWidth={1.5} />
      {p > 0 && (
        <path
          d="M3 6.200L5.300 8.500L9.200 3.800"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - p}
          stroke="var(--d-ink)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

/** The logo's proportions: how far apart its circles are for their radius. */
const LOGO_SPREAD = 152.206 / 121.397;
const LOGO_HATCH_SLOPE = 0.41;

/** The logo as geometry, for any radius: two circles and the lens they share. */
export function circles(cx: number, cy: number, r: number) {
  const half = (LOGO_SPREAD * r) / 2;
  const reach = Math.sqrt(r * r - half * half);
  const left = cx - half;
  const right = cx + half;
  const top = `${cx} ${cy - reach}`;
  const foot = `${cx} ${cy + reach}`;
  return {
    left,
    right,
    leftDisc: `M${left - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
    rightDisc: `M${right - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
    lens: `M${top}A${r} ${r} 0 0 1 ${foot}A${r} ${r} 0 0 1 ${top}Z`,
    leftOnly: `M${top}A${r} ${r} 0 1 0 ${foot}A${r} ${r} 0 0 1 ${top}Z`,
  };
}

/** The logo's hatching, for where two things meet. `id` must be unique on the page. */
export function Hatch({ id, d, gap = 9, stroke = 2 }: { id: string; d: string; gap?: number; stroke?: number }) {
  return (
    <>
      <pattern id={id} width={gap * 4} height={gap} patternUnits="userSpaceOnUse" patternTransform={`skewY(${(Math.atan(LOGO_HATCH_SLOPE) * 180) / Math.PI})`}>
        <path d={`M0 ${gap / 2}H${gap * 4}`} stroke="var(--d-on-blue)" strokeWidth={stroke} />
      </pattern>
      <path d={d} fill="var(--d-blue)" />
      <path d={d} fill={`url(#${id})`} />
    </>
  );
}
