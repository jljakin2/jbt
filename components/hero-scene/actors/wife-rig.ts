import { MIRROR_X, MUG, type Side } from "../geometry";

// One rig, posed by numbers. Positions are blocked for the right of the desk
// and the whole figure is mirrored for the left, so her tucked ear and the
// arm she works with always face Jeff.

/** Shoulder pivot relative to the base of her neck, then two bones. */
export const ARM = {
  shoulder: { x: -54, y: 26 },
  upper: 52,
  fore: 44,
} as const;

/** Where the wrist sits over the mug's rim while the hand holds it. */
export const GRIP = { x: MUG.cx + 1, y: MUG.top - 11 } as const;

export const HEAD_SCALE = 1.15;
/** Top of her hair above the head's centre, before the head is scaled. */
export const HAIR_TOP = 60;

export type WifePose = {
  /** Which side of the desk she is working; left is the mirrored layout. */
  side: Side;
  /** Base of the neck, and the lean of everything above the desk. */
  root: { x: number; y: number; lean: number };
  /** Head centre relative to the root. */
  head: { x: number; y: number; tilt: number };
  /** How far the features slide across the face to turn the gaze. */
  look: { x: number; y: number };
  /** 0 is eyes open, 1 is shut. Only a blink closes them. */
  lid: number;
  smile: number;
  /**
   * Joint rotations in degrees, each relative to its parent, and each bone's
   * drawn length: shorter than the bone when the arm points out of the
   * picture, toward the desk.
   */
  arm: {
    upper: number;
    fore: number;
    hand: number;
    upperLength: number;
    foreLength: number;
  };
  /** Where the wrist was asked to be, before the arm was solved. */
  wrist: { x: number; y: number };
  /** The hand's angle on the stage; a held mug tilts with it. */
  handAngle: number;
  /** 0 is an open hand, 1 is fingers wrapped over the mug. */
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

export function shoulderOf(root: WifePose["root"]) {
  const s = rotate(ARM.shoulder, root.lean);
  return { x: root.x + s.x, y: root.y + s.y };
}

// Two-bone arm: the elbow always bends away from her body.
export function solveArm(
  root: WifePose["root"],
  wrist: { x: number; y: number },
  handAngle: number,
  upperLength: number,
  foreLength: number,
): WifePose["arm"] {
  const shoulder = shoulderOf(root);
  const dx = wrist.x - shoulder.x;
  const dy = wrist.y - shoulder.y;
  const d = Math.min(Math.hypot(dx, dy), upperLength + foreLength - 0.1);
  const bend = Math.acos(
    (upperLength * upperLength + d * d - foreLength * foreLength) /
      (2 * upperLength * d),
  );
  const upperAngle = Math.atan2(-dx, dy) + bend;
  const elbow = {
    x: shoulder.x - upperLength * Math.sin(upperAngle),
    y: shoulder.y + upperLength * Math.cos(upperAngle),
  };
  const foreAngle = Math.atan2(-(wrist.x - elbow.x), wrist.y - elbow.y);

  return {
    upper: deg(upperAngle) - root.lean,
    fore: deg(foreAngle - upperAngle),
    hand: handAngle - deg(foreAngle),
    upperLength,
    foreLength,
  };
}

const n = (v: number) => String(Math.round(v * 100) / 100);

export type RigAttributes = ReturnType<typeof rigAttributes>;

/** The transform and opacity of every moving part for a pose. */
export function rigAttributes(pose: WifePose) {
  const { root, head, look, arm, wrist, grip } = pose;
  const mirror =
    pose.side === "left" ? `translate(${n(MIRROR_X)} 0) scale(-1 1)` : "";
  const placed = `${mirror} translate(${n(root.x)} ${n(root.y)}) rotate(${n(root.lean)})`;
  const headAt = `translate(${n(head.x)} ${n(head.y)}) rotate(${n(head.tilt)}) scale(${HEAD_SCALE})`;

  return {
    transform: {
      body: placed,
      armRoot: placed,
      stage: mirror,
      hairBack: headAt,
      head: headAt,
      // The neck keeps its base on the shoulders and its top under the chin.
      neck: `matrix(1 0 ${n(-head.x / 60)} ${n((-20 - head.y) / 30)} 0 14)`,
      farArm: `translate(54 26) rotate(${n(2 - root.lean * 0.9)})`,
      features: `translate(${n(look.x)} ${n(look.y)})`,
      eyes: `translate(0 -1.5) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 1.5)`,
      // One closed mouth: the smile is the same curve, wider and deeper.
      mouth: `translate(0 18.8) scale(${n(1 + 0.3 * pose.smile)} ${n(1 + 0.9 * pose.smile)}) translate(0 -18.8)`,
      upper: `translate(${ARM.shoulder.x} ${ARM.shoulder.y}) rotate(${n(arm.upper)})`,
      upperBone: `scale(1 ${n(arm.upperLength / ARM.upper)})`,
      fore: `translate(0 ${n(arm.upperLength)}) rotate(${n(arm.fore)})`,
      foreBone: `scale(1 ${n(arm.foreLength / ARM.fore)})`,
      hand: `translate(0 ${n(arm.foreLength)}) rotate(${n(arm.hand)})`,
      fingers: `translate(0 ${n(12 - 6 * grip)}) scale(1 ${n(0.74 + 0.26 * grip)}) translate(0 -6)`,
      // The thumb slides in under the palm as the hand closes.
      thumb: `translate(${n(-8 * grip)} 0)`,
      mug: `rotate(${n(pose.handAngle)} ${n(wrist.x)} ${n(wrist.y)}) translate(${n(wrist.x - GRIP.x)} ${n(wrist.y - GRIP.y)})`,
    },
    opacity: {
      creases: 0.8 * grip,
      mug: pose.holding ? 1 : 0,
    },
  };
}

export type RigParts = Partial<
  Record<
    keyof RigAttributes["transform"] | keyof RigAttributes["opacity"],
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

export function poseRig(parts: RigParts, pose: WifePose) {
  const { transform, opacity } = rigAttributes(pose);
  (Object.keys(transform) as (keyof typeof transform)[]).forEach((part) =>
    parts[part]?.setAttribute("transform", transform[part]),
  );
  (Object.keys(opacity) as (keyof typeof opacity)[]).forEach((part) =>
    parts[part]?.setAttribute("opacity", n(opacity[part])),
  );
}
