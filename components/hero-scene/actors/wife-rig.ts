import { MIRROR_X, MUG, type Side } from "../geometry";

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

// Closed lips: a level line at 0, which the smile bows downward and widens.
function mouthPath(smile: number) {
  const half = 8 + 2 * smile;
  const top = 19.4 - 0.9 + 4.7 * smile;
  const bottom = 19.4 + 0.9 + 7.1 * smile;
  return `M${n(-half)} 19.4C${n(-half / 3)} ${n(top)} ${n(half / 3)} ${n(top)} ${n(half)} 19.4C${n(half / 2)} ${n(bottom)} ${n(-half / 2)} ${n(bottom)} ${n(-half)} 19.4Z`;
}

// The same lips seen three-quarters on: the far half is the shorter.
function turnedMouthPath(smile: number) {
  const near = 10.5 - 1.8 * smile;
  const far = 17.5 + 5 + 1.2 * smile;
  const top = 19.4 - 0.9 + 4.7 * smile;
  const bottom = 19.4 + 0.9 + 7.1 * smile;
  const third = (far - near) / 3;
  return `M${n(near)} 19.4C${n(near + third)} ${n(top)} ${n(far - third)} ${n(top)} ${n(far)} 19.4C${n(far - third / 2)} ${n(bottom)} ${n(near + third / 2)} ${n(bottom)} ${n(near)} 19.4Z`;
}

/** How turned she has to be before she is drawn three-quarters on. */
export const TURNED_FROM = 0.5;
/** Shoulders seen three-quarters on, as a share of their full width. */
export const TURNED_WIDTH = 0.7;
/** How much narrower she is drawn at the moment the drawings change over. */
const SQUASH = 0.16;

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
  // Three-quarters on she is one drawing, flipped for the way she faces.
  const turned = Math.abs(turn) >= TURNED_FROM;
  const way = turn < 0 ? -1 : 1;
  // Either side of the frame where one drawing gives way to the other she is
  // drawn narrower, as someone edge-on is.
  const edgeOn =
    1 - SQUASH * Math.max(0, 1 - Math.abs(Math.abs(turn) - TURNED_FROM) / 0.16);
  const faced = `scale(${n(way * edgeOn)} 1)`;
  const square = `scale(${n(edgeOn)} 1)`;
  const turnedHeadAt = `translate(${n(way * head.x)} ${n(head.y)}) rotate(${n(way * head.tilt)}) scale(${HEAD_SCALE})`;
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
      torso: `scale(${n(root.width)} 1)`,
      hairBack: `${headAt} rotate(${n(pose.hair)} 0 -30)`,
      locks: `rotate(${n(1.3 * pose.hair)} 0 -20)`,
      head: headAt,
      // The neck keeps its base on the shoulders and its top under the chin.
      neck: `matrix(1 0 ${n(-head.x / 60)} ${n((-20 - head.y) / 30)} 0 14)`,
      features: `translate(${n(look.x + 12 * turn)} ${n(look.y)})`,
      eyes: `translate(0 -1.5) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 1.5)`,
      frontBody: square,
      frontHead: square,
      turnedBody: faced,
      turnedTorso: `scale(${n(root.width / TURNED_WIDTH)} 1)`,
      turnedHairBack: `${turnedHeadAt} rotate(${n(way * pose.hair)} 0 -30)`,
      turnedNeck: `matrix(1 0 ${n((-way * head.x) / 60)} ${n((-20 - head.y) / 30)} 0 14)`,
      turnedHead: `${faced} ${turnedHeadAt}`,
      turnedLocks: `rotate(${n(1.3 * way * pose.hair)} 0 -20)`,
      turnedFeatures: `translate(${n(0.35 * way * look.x)} ${n(look.y)})`,
      turnedEyes: `translate(0 -1.5) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 1.5)`,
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
    },
    // Whichever arm is on her far side as she walks is drawn behind her,
    // unless it is carrying something.
    display: {
      frontBody: show(!turned),
      frontHead: show(!turned),
      turnedBody: show(turned),
      turnedHead: show(turned),
      arm: show(!turned || way > 0 || pose.holding),
      armBehind: show(turned && way < 0 && !pose.holding),
      farArm: show(!turned || way < 0),
      farArmBehind: show(turned && way > 0),
    },
    d: {
      mouth: mouthPath(pose.smile),
      turnedMouth: turnedMouthPath(pose.smile),
    },
  };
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
  write(parts.mouth, "d", d.mouth);
  write(parts.turnedMouth, "d", d.turnedMouth);
}
