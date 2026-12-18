import { MIRROR_X, MUG, type Side } from "../geometry";
import { SHAPES } from "./wife-shapes";

// One rig, posed by numbers. Positions are blocked for the left of the desk
// and the whole figure is mirrored for the right, so the arm she works with
// is always the one on the outside, where the cup's handle is.

/** Shoulder pivot relative to the base of her neck, then two bones. */
export const ARM = {
  shoulder: { x: -52, y: 26 },
  upper: 52,
  fore: 44,
} as const;
/** From her wrist to the middle of her fist, which is what holds things. */
export const FIST = 13;

export const HEAD_SCALE = 1.15;
/** Top of her hair above the head's centre, before the head is scaled. */
export const HAIR_TOP = 60;

export type WifePose = {
  /** Which side of the desk she is working; right is the mirrored layout. */
  side: Side;
  /**
   * Base of the neck, the lean of everything above the desk, and how wide
   * her shoulders are drawn: 1 facing us, less as she turns to walk.
   */
  root: { x: number; y: number; lean: number; width: number };
  /**
   * Which way she faces: 0 is square to the desk, 1 is three-quarters on
   * toward the middle of the stage and -1 the same toward the wings.
   */
  turn: number;
  /** How far her working shoulder has dropped into a reach. */
  shoulder: number;
  /** Head centre relative to the root. */
  head: { x: number; y: number; tilt: number };
  /** How far the features slide across the face to turn the gaze. */
  look: { x: number; y: number };
  /** 0 is eyes open, 1 is shut. Only a blink closes them. */
  lid: number;
  smile: number;
  /** Joint rotations in degrees, each relative to its parent. */
  arm: { upper: number; fore: number };
  /** Her other arm, which only ever hangs and swings. Outward is positive. */
  far: { upper: number; fore: number };
  /** How far her hair trails behind her head, in degrees. */
  hair: number;
  /** Where the middle of her fist was asked to be, before the arm was solved. */
  fist: { x: number; y: number };
  /** 0 is an open hand, 1 is a fist closed on the mug's handle. */
  grip: number;
  holding: boolean;
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function rotate(p: { x: number; y: number }, degrees: number) {
  const a = rad(degrees);
  return {
    x: p.x * Math.cos(a) - p.y * Math.sin(a),
    y: p.x * Math.sin(a) + p.y * Math.cos(a),
  };
}

export function shoulderOf(root: WifePose["root"], drop = 0) {
  const s = rotate(
    { x: ARM.shoulder.x * root.width, y: ARM.shoulder.y + drop },
    root.lean,
  );
  return { x: root.x + s.x, y: root.y + s.y };
}

// Two-bone arm from the shoulder to the fist; the hand stays in line with
// the forearm. The elbow bends out from the desk, or in when `out` is -1.
export function solveArm(
  root: WifePose["root"],
  fist: { x: number; y: number },
  drop = 0,
  out: 1 | -1 = 1,
): WifePose["arm"] {
  const upper = ARM.upper;
  const fore = ARM.fore + FIST;
  const shoulder = shoulderOf(root, drop);
  const dx = fist.x - shoulder.x;
  const dy = fist.y - shoulder.y;
  const d = Math.min(Math.hypot(dx, dy), upper + fore - 0.1);
  const bend = Math.acos(
    (upper * upper + d * d - fore * fore) / (2 * upper * d),
  );
  const upperAngle = Math.atan2(-dx, dy) + out * bend;
  const elbow = {
    x: shoulder.x - upper * Math.sin(upperAngle),
    y: shoulder.y + upper * Math.cos(upperAngle),
  };
  const foreAngle = Math.atan2(-(fist.x - elbow.x), fist.y - elbow.y);

  return {
    upper: deg(upperAngle) - root.lean,
    fore: deg(foreAngle - upperAngle),
  };
}

const n = (v: number) => String(Math.round(v * 100) / 100);

export type RigAttributes = ReturnType<typeof rigAttributes>;

const mix = (from: number, to: number, by: number) => from + (to - from) * by;

// Closed lips: a level line at 0, which the smile bows downward and widens.
// Three-quarters on, the half of them on her far side is the shorter.
function mouthPath(smile: number, by: number, way: 1 | -1) {
  const half = 8 + 2 * smile;
  const near = 10.5 - 1.8 * smile;
  const far = 22.5 + 1.2 * smile;
  const left = mix(-half, way > 0 ? near : -far, by);
  const right = mix(half, way > 0 ? far : -near, by);
  const top = 19.4 - 0.9 + 4.7 * smile;
  const bottom = 19.4 + 0.9 + 7.1 * smile;
  const third = (right - left) / 3;
  const under = (right - left) * mix(0.25, 1 / 6, by);
  return `M${n(left)} 19.4C${n(left + third)} ${n(top)} ${n(right - third)} ${n(top)} ${n(right)} 19.4C${n(right - under)} ${n(bottom)} ${n(left + under)} ${n(bottom)} ${n(left)} 19.4Z`;
}

/** An ellipse as a path, so that it can be redrawn like any other outline. */
function oval(cx: number, cy: number, rx: number, ry: number) {
  const kx = 0.5523 * rx;
  const ky = 0.5523 * ry;
  return `M${n(cx - rx)} ${n(cy)}C${n(cx - rx)} ${n(cy - ky)} ${n(cx - kx)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)}C${n(cx + kx)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - ky)} ${n(cx + rx)} ${n(cy)}C${n(cx + rx)} ${n(cy + ky)} ${n(cx + kx)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)}C${n(cx - kx)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + ky)} ${n(cx - rx)} ${n(cy)}Z`;
}

/** How turned she has to be before her far arm is the one behind her. */
export const TURNED_FROM = 0.5;
/** Shoulders seen three-quarters on, as a share of their full width. */
export const TURNED_WIDTH = 0.7;
/**
 * She is drawn square on up to the first of these and three-quarters on
 * from the second; between them every outline is on its way across.
 */
const TURNING = [0.36, 0.96];

/** 0 drawn square on, 1 three-quarters on. */
export function turnedBy(turn: number) {
  const by = (Math.abs(turn) - TURNING[0]) / (TURNING[1] - TURNING[0]);
  return Math.min(1, Math.max(0, by));
}

/** The transform, opacity and outline of every moving part for a pose. */
export function rigAttributes(pose: WifePose) {
  const { root, head, look, arm, far, fist, grip, turn } = pose;
  const shoulderX = ARM.shoulder.x * root.width;
  const shoulderY = ARM.shoulder.y + pose.shoulder;
  const mirror =
    pose.side === "right" ? `translate(${n(MIRROR_X)} 0) scale(-1 1)` : "";
  const placed = `${mirror} translate(${n(root.x)} ${n(root.y)}) rotate(${n(root.lean)})`;
  const headAt = `translate(${n(head.x)} ${n(head.y)}) rotate(${n(head.tilt)}) scale(${HEAD_SCALE})`;
  // The thumb only comes out once the fingers are most of the way closed.
  const thumbOut = Math.max(0, 2 * grip - 1);
  const turned = Math.abs(turn) >= TURNED_FROM;
  const way = turn < 0 ? -1 : 1;
  const by = turnedBy(turn);
  // What only shows once she has turned is drawn on the side she faces.
  const sided = `scale(${way} 1)`;
  const show = (on: boolean) => (on ? "inline" : "none");
  const upper = `translate(${n(shoulderX)} ${n(shoulderY)}) rotate(${n(arm.upper)})`;
  // The same arm drawn the other way round, on her other shoulder.
  const farUpper = `translate(${n(-shoulderX)} ${ARM.shoulder.y}) scale(-1 1) rotate(${n(far.upper)})`;
  const farFore = `translate(0 ${ARM.upper}) rotate(${n(far.fore)})`;

  return {
    transform: {
      body: placed,
      armRoot: placed,
      stage: mirror,
      // Her shoulders narrow as she turns, and their outline is redrawn
      // narrower as well, so the two are not counted twice.
      torso: `scale(${n(root.width * mix(1, 1 / TURNED_WIDTH, by))} 1)`,
      hairBack: `${headAt} rotate(${n(pose.hair)} 0 -30)`,
      locks: `rotate(${n(1.3 * pose.hair)} 0 -20)`,
      head: headAt,
      // The neck keeps its base on the shoulders and its top under the chin.
      neck: `matrix(1 0 ${n(-head.x / 60)} ${n((-20 - head.y) / 30)} 0 14)`,
      features: `translate(${n(mix(look.x + 12 * turn, 0.35 * look.x, by))} ${n(look.y)})`,
      eyes: `translate(0 -1.5) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 1.5)`,
      strandsBack: sided,
      strandsLock: sided,
      earShade: sided,
      upper,
      upperBehind: upper,
      farUpper,
      farUpperBehind: farUpper,
      farFore,
      farForeBehind: farFore,
      fore: `translate(0 ${ARM.upper}) rotate(${n(arm.fore)})`,
      foreBehind: `translate(0 ${ARM.upper}) rotate(${n(arm.fore)})`,
      // Fingers curl by getting shorter, until they are inside the fist.
      fingers: `translate(0 ${FIST + 3}) scale(1 ${n(1 - 0.8 * grip)}) translate(0 ${-FIST - 3})`,
      fingersBehind: `translate(0 ${FIST + 3}) scale(1 ${n(1 - 0.8 * grip)}) translate(0 ${-FIST - 3})`,
      // The thumb lies along the top of whatever she holds, however the
      // forearm is turned, and tucks behind the palm when the hand is open.
      thumb: `translate(0 ${FIST}) rotate(${n(-root.lean - arm.upper - arm.fore)}) translate(0 ${n(8 * (1 - thumbOut))})`,
      thumbBehind: `translate(0 ${FIST}) rotate(${n(-root.lean - arm.upper - arm.fore)}) translate(0 ${n(8 * (1 - thumbOut))})`,
      // The held mug hangs upright from her fist by its handle.
      mug: `translate(${n(fist.x - MUG.handle.x + MUG.cx)} ${n(fist.y - MUG.handle.y)})`,
    },
    opacity: {
      mug: pose.holding ? 1 : 0,
      hairDeep: 1 - by,
      strands: 1 - by,
      strandsBack: by,
      strandsLock: by,
      earShade: by,
      // Facing the wings it is her other ear, and its hoop, that show.
      otherEar: way < 0 ? 1 : 0,
      ring: way < 0 ? 1 - by : 1,
      otherRing: way < 0 ? by : 0,
    },
    // Whichever arm is on her far side as she walks is drawn behind her,
    // unless it is carrying something.
    display: {
      arm: show(!turned || way > 0 || pose.holding),
      armBehind: show(turned && way < 0 && !pose.holding),
      farArm: show(!turned || way < 0),
      farArmBehind: show(turned && way > 0),
    },
    d: {
      ...outlines(by, way),
      mouth: mouthPath(pose.smile, by, way),
      eyeLeft: oval(
        mix(-13.2, way > 0 ? 7 : -23.5, by),
        -1.5,
        mix(2.6, way > 0 ? 2.6 : 2.1, by),
        2.6,
      ),
      eyeRight: oval(
        mix(13.2, way > 0 ? 23.5 : -7, by),
        -1.5,
        mix(2.6, way > 0 ? 2.1 : 2.6, by),
        2.6,
      ),
      ring: oval(
        way > 0 ? mix(-34.5, -24, by) : -34.5,
        mix(16.5, 15.5, by),
        4.4,
        4.4,
      ),
    },
  };
}

function outlines(by: number, way: 1 | -1) {
  const names = Object.keys(SHAPES) as (keyof typeof SHAPES)[];
  return Object.fromEntries(
    names.map((name) => [name, SHAPES[name](by, way)]),
  ) as Record<keyof typeof SHAPES, string>;
}

export type RigParts = Partial<
  Record<
    | keyof RigAttributes["transform"]
    | keyof RigAttributes["opacity"]
    | keyof RigAttributes["display"]
    | keyof RigAttributes["d"],
    Element
  >
>;

export function collectRig(...roots: (Element | null)[]) {
  const parts: Record<string, Element> = {};
  roots.forEach((root) =>
    root?.querySelectorAll("[data-rig]").forEach((el) => {
      parts[el.getAttribute("data-rig")!] = el;
    }),
  );
  return parts as RigParts;
}

// Most of her holds still from one frame to the next, so a part is only
// written when what it is given has changed.
function write(part: Element | undefined, attribute: string, value: string) {
  if (part && part.getAttribute(attribute) !== value)
    part.setAttribute(attribute, value);
}

export function poseRig(parts: RigParts, pose: WifePose) {
  const { transform, opacity, display, d } = rigAttributes(pose);
  (Object.keys(transform) as (keyof typeof transform)[]).forEach((part) =>
    write(parts[part], "transform", transform[part]),
  );
  (Object.keys(opacity) as (keyof typeof opacity)[]).forEach((part) =>
    write(parts[part], "opacity", n(opacity[part])),
  );
  (Object.keys(display) as (keyof typeof display)[]).forEach((part) =>
    write(parts[part], "display", display[part]),
  );
  (Object.keys(d) as (keyof typeof d)[]).forEach((part) =>
    write(parts[part], "d", d[part]),
  );
}
