import { MIRROR_X, MUG, type Side } from "../geometry";
import { lips, SHAPES, SQUARE, TURNED } from "./wife-shapes";

// One rig, posed by numbers. Positions are blocked for the left of the desk
// and the whole figure is mirrored for the right, so the arm she works with
// is always the one on the outside, where the cup's handle is.

/** Shoulder pivot relative to the base of her neck, then two bones. */
export const ARM = {
  shoulder: { x: -46, y: 25 },
  upper: 52,
  fore: 44,
} as const;
/** From her wrist to the middle of her fist, which is what holds things. */
export const FIST = 13;

export const HEAD_SCALE = 1.15;
/** Top of her hair above the head's centre, before the head is scaled. */
export const HAIR_TOP = 50;

export type WifePose = {
  /** Which side of the desk she is working; right is the mirrored layout. */
  side: Side;
  /**
   * Base of the neck, the lean of everything above the desk, and how wide
   * her shoulders are drawn: 1 facing us, less as she turns to walk.
   */
  root: { x: number; y: number; lean: number; width: number };
  /**
   * Which way her body faces: 0 is square to the desk, 1 is three-quarters
   * on toward the middle of the stage and -1 the same toward the wings.
   */
  turn: number;
  /** The same for her head, which turns ahead of her body. */
  headTurn: number;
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
  /** The cup she is holding is the fresh one, not the one she took away. */
  fresh: boolean;
  /** How far the steam of a cup she carries trails behind it, in degrees. */
  steam: number;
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

/** Shoulders seen three-quarters on, as a share of their full width. */
export const TURNED_WIDTH = 0.7;
/**
 * How far her head has turned when its drawing changes from the one square
 * on to the one three-quarters on.
 */
export const HEAD_SWAP = 0.6;
/** How much narrower her head is drawn at that moment. */
const NARROW = 0.14;
/**
 * How far her features have slid across each drawing by then, which puts
 * them in the same place in both.
 */
const SLID = { square: 9, turned: -8.5 };
/**
 * How much closer together the square drawing's features are by then: the
 * far side of a face that turns away is seen at more of an angle.
 */
const SQUEEZE = 0.2;
/**
 * Her other arm is always behind her. It hangs this far out from its
 * shoulder: square on, where it shows beside her; facing the middle of the
 * stage, where she hides it; and facing the wings, where it trails her.
 */
const FAR_OUT = { square: 8, toward: -10, away: 4 };

/** Where the fresh cup waits until it is in her hand: nowhere near. */
const WAITING = "translate(-2000 0)";

/** Which drawing of her head shows for a turn of it. */
export const headTurned = (headTurn: number) => Math.abs(headTurn) >= HEAD_SWAP;

/** The transform, display and outline of every moving part for a pose. */
export function rigAttributes(pose: WifePose) {
  const { root, head, look, arm, far, fist, grip, turn, headTurn } = pose;
  const shoulderX = ARM.shoulder.x * root.width;
  const shoulderY = ARM.shoulder.y + pose.shoulder;
  const mirror =
    pose.side === "right" ? `translate(${n(MIRROR_X)} 0) scale(-1 1)` : "";
  const placed = `${mirror} translate(${n(root.x)} ${n(root.y)}) rotate(${n(root.lean)})`;
  const by = Math.abs(turn);
  const way = turn < 0 ? -1 : 1;
  const headBy = Math.abs(headTurn);
  const headWay = headTurn < 0 ? -1 : 1;
  const turnedHead = headTurned(headTurn);
  // From square on up to the swap, and from the swap on round.
  const before = Math.min(headBy / HEAD_SWAP, 1);
  const after = Math.min((1 - headBy) / (1 - HEAD_SWAP), 1);
  // Her head is narrowest where the drawings swap.
  const narrow = 1 - NARROW * (turnedHead ? after : before) ** 2;
  const headAt = `translate(${n(head.x)} ${n(head.y)}) rotate(${n(head.tilt)}) scale(${n(HEAD_SCALE * narrow)} ${HEAD_SCALE})`;
  const lids = `translate(0 -1) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 1)`;
  const farOut = mix(
    FAR_OUT.square,
    way > 0 ? FAR_OUT.toward : FAR_OUT.away,
    by,
  );
  const show = (on: boolean) => (on ? "inline" : "none");
  // A held mug hangs upright from her fist by its handle.
  const held = `translate(${n(fist.x - MUG.handle.x + MUG.cx)} ${n(fist.y - MUG.handle.y)})`;

  return {
    transform: {
      body: placed,
      armRoot: placed,
      stage: mirror,
      // Her shoulders narrow as she turns, and their outline is redrawn
      // narrower as well, so the two are not counted twice.
      torso: `scale(${n(root.width * mix(1, 1 / TURNED_WIDTH, by))} 1)`,
      hairBack: `${headAt} rotate(${n(pose.hair)} 0 -30)`,
      head: headAt,
      // The neck keeps its base on the shoulders and its top under the chin.
      neck: `matrix(1 0 ${n(-head.x / 60)} ${n((-20 - head.y) / 30)} 0 14)`,
      // The three-quarter drawing faces +x, and is mirrored to face -x.
      headTurned: `scale(${headWay} 1)`,
      hairBackTurned: `scale(${headWay} 1)`,
      featuresSquare: `translate(${n(look.x + SLID.square * before * headWay)} ${n(look.y)}) scale(${n(1 - SQUEEZE * before)} 1)`,
      // Her cheeks turn with her head, and stay where they are for a glance.
      cheeksSquare: `translate(${n(SLID.square * before * headWay)} 0) scale(${n(1 - SQUEEZE * before)} 1)`,
      featuresTurned: `translate(${n(0.35 * look.x * headWay + SLID.turned * after)} ${n(look.y)})`,
      eyesSquare: lids,
      eyesTurned: lids,
      upper: `translate(${n(shoulderX)} ${n(shoulderY)}) rotate(${n(arm.upper)})`,
      // The same arm drawn the other way round, on her other shoulder.
      farUpper: `translate(${n(-shoulderX + farOut)} ${ARM.shoulder.y}) scale(-1 1) rotate(${n(far.upper)})`,
      farFore: `translate(0 ${ARM.upper}) rotate(${n(far.fore)})`,
      fore: `translate(0 ${ARM.upper}) rotate(${n(arm.fore)})`,
      // Fingers curl by getting shorter, until they are inside the fist.
      fingers: `translate(0 ${FIST + 3}) scale(1 ${n(1 - 0.8 * grip)}) translate(0 ${-FIST - 3})`,
      // The thumb lies along the top of whatever she holds, however the
      // forearm is turned, and tucks behind the palm when the hand is open.
      thumb: `translate(0 ${FIST}) rotate(${n(-root.lean - arm.upper - arm.fore)}) translate(0 ${n(8 * (1 - grip))})`,
      mug: held,
      // The fresh cup is steaming from the start, and waits out of sight:
      // steam that began as it came into view would redraw the desk.
      mugFresh: pose.holding && pose.fresh ? held : WAITING,
      // Its steam trails from where it leaves the cup.
      steam: `translate(0 ${MUG.top}) skewX(${n(pose.steam)}) translate(0 ${-MUG.top})`,
    },
    display: {
      // One drawing of her head or the other.
      headSquare: show(!turnedHead),
      headTurned: show(turnedHead),
      hairBackSquare: show(!turnedHead),
      hairBackTurned: show(turnedHead),
      // Facing the wings her hair is over the ear that would show the hoop.
      sweep: show(headWay < 0),
      ringTurned: show(headWay > 0),
      // Her collarbones are drawn for the square view, and change with it.
      collar: show(!turnedHead),
      mug: show(pose.holding && !pose.fresh),
    },
    d: {
      ...outlines(by, way),
      lipUpperSquare: lips(pose.smile, SQUARE.lip).upper,
      lipLowerSquare: lips(pose.smile, SQUARE.lip).lower,
      lipUpperTurned: lips(pose.smile, TURNED.lip).upper,
      lipLowerTurned: lips(pose.smile, TURNED.lip).lower,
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
  const { transform, display, d } = rigAttributes(pose);
  (Object.keys(transform) as (keyof typeof transform)[]).forEach((part) =>
    write(parts[part], "transform", transform[part]),
  );
  (Object.keys(display) as (keyof typeof display)[]).forEach((part) =>
    write(parts[part], "display", display[part]),
  );
  (Object.keys(d) as (keyof typeof d)[]).forEach((part) =>
    write(parts[part], "d", d[part]),
  );
}
