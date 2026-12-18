import { STAGE } from "../geometry";

// The boys, as data. Everything about a boy's build follows from how tall he
// is, so a kid is a height, a shirt and a way of running; the rest of this
// file turns that into a figure and poses it.

export type KidSpec = {
  id: string;
  /** Standing height in centimetres. */
  height: number;
  /** Fill of his T-shirt: one of the stage's palette variables. */
  top: string;
  /** A proper run, or a toddler's: hands up for balance, rocking side to side. */
  gait: "run" | "toddle";
};

export const KIDS: KidSpec[] = [
  { id: "seven", height: 122, top: "var(--hero-eye)", gait: "run" },
  { id: "four", height: 102, top: "var(--hero-wife-gold)", gait: "run" },
  { id: "two", height: 87, top: "var(--hero-leaf)", gait: "toddle" },
];

// Jeff, seated, is 55cm from the desk top (74cm) to the top of his hair, and
// that is 284 stage units: 5.2 units to the centimetre. The boys pass behind
// his chair, so they are drawn at four fifths of that.
const UNITS_PER_CM = 4.2;
const DESK_CM = 74;
/** The head every boy's head is scaled from, hair included. */
const HEAD = { width: 60, top: -36, chin: 31 };
/** Half the width of the face of that head, before it is scaled. */
export const FACE = 28;
const NECK = 3;
/** Jeff's shoulders at their lowest: a boy ducked under this is out of sight. */
const COVER = 206;

const round = (v: number) => Math.round(v * 100) / 100;
const n = (v: number) => String(round(v));

/** Sizes of one boy's parts, in stage units, from his height. */
export function kidFigure(spec: KidSpec) {
  // 0 for the two year old, 1 for the seven year old.
  const grown = (spec.height - 87) / 35;
  // Heads hardly grow between two and seven; shoulders and arms do. Jeff's
  // face is 74 across; a seven year old's is nine tenths of a man's, and
  // four fifths of that again for standing behind him: 54.
  const headScale = (55 + 3 * grown) / HEAD.width;
  const headHeight = (HEAD.chin - HEAD.top) * headScale;
  const headTop = STAGE.deskTop - (spec.height - DESK_CM) * UNITS_PER_CM;
  const shoulder = 28 + 10 * grown;
  return {
    grown,
    headScale,
    /** Head centre above the base of the neck. */
    headY: -NECK - HEAD.chin * headScale,
    /** Base of the neck when he stands straight. */
    neckY: headTop + headHeight + NECK,
    /** How far he has to drop to pass behind Jeff unseen. */
    duck: Math.max(0, COVER - headTop),
    shoulder,
    // A runner is seen from the side, so he is narrower than he is wide.
    chest: spec.gait === "run" ? shoulder * 0.84 : shoulder,
    arm: {
      upper: 27 + 15 * grown,
      fore: 24 + 14 * grown,
      width: 8 + 1.5 * grown,
    },
    hand: 8.5 + 1.5 * grown,
  };
}

export type KidPose = {
  /** Base of his neck across the stage. */
  x: number;
  /** 1 runs to the right, -1 to the left: the figure is mirrored. */
  direction: 1 | -1;
  /** Where he is in his stride, in turns: one turn is two steps. */
  stride: number;
  /** 0 standing, 1 flat out. Scales every swing, lean and bounce. */
  effort: number;
  /** 0 upright, 1 ducked right down behind his dad. */
  duck: number;
  /** How far the features slide across the face to turn the gaze. */
  look: { x: number; y: number };
  /** Degrees his head tips back to look up. */
  chinUp: number;
  /** Degrees added at each shoulder: positive brings that hand down. */
  hands: { lead: number; trail: number };
  /** 0 is eyes open, 1 is shut. */
  lid: number;
};

export type KidAttributes = ReturnType<typeof kidAttributes>;

/** The transform of every moving part of one boy for a pose. */
export function kidAttributes(spec: KidSpec, pose: KidPose) {
  const figure = kidFigure(spec);
  const { effort, duck, look } = pose;
  const turn = 2 * Math.PI * pose.stride;
  const toddling = spec.gait === "toddle";
  // The parts of a stride do not land together: the arms lead, the body
  // comes down on each step a moment later and the head nods after that.
  const swing = Math.sin(turn) * effort;
  const follow = Math.sin(turn - 0.5) * effort;
  const step = Math.sin(turn - 0.3) ** 2 * effort;
  const nod = Math.sin(2 * turn - 1.7) * effort;

  // A runner leans into it and leaves the ground twice a stride. A toddler
  // stays upright and rocks from foot to foot instead. Smaller boys bounce
  // more for their size.
  const lean = toddling
    ? 2 * effort + 7 * swing
    : 9 * effort + 1.5 * nod + 10 * duck;
  const lift = (toddling ? 3 : 6 - 1.5 * figure.grown) * step;
  // The head stays nearer level than the body does.
  const tilt = -lean * 0.55 + (toddling ? 2.5 * follow : 1.8 * nod);

  // Arm angles, each relative to its parent; a negative angle is forward.
  // The toddler holds his hands up by his ears and they wave as he rocks.
  // A ducking boy pulls his elbows in.
  const pump = (48 - 6 * figure.grown) * (1 - 0.5 * duck);
  const arms = toddling
    ? {
        lead: {
          upper: -152 - 9 * follow + pose.hands.lead,
          fore: 16 + 10 * follow,
        },
        trail: {
          upper: 152 - 9 * follow - pose.hands.trail,
          fore: -16 + 10 * follow,
        },
      }
    : {
        lead: { upper: 6 - pump * swing, fore: -(84 + 14 * follow) * effort },
        trail: { upper: 6 + pump * swing, fore: -(84 - 14 * follow) * effort },
      };

  const mirror = pose.direction === -1 ? "scale(-1 1)" : "";
  // Seen from the side, both shoulders sit near the middle of him.
  const shoulderX = toddling ? figure.shoulder - figure.arm.width : 2;
  const limb = (x: number, y: number, angle: number) =>
    `translate(${n(x)} ${n(y)}) rotate(${n(angle)})`;

  return {
    figure,
    transform: {
      body: `translate(${n(pose.x)} ${n(figure.neckY + figure.duck * duck - lift)}) ${mirror} rotate(${n(lean)})`,
      head: `translate(${toddling ? 0 : 3} ${n(figure.headY)}) rotate(${n(tilt - pose.chinUp)}) scale(${n(figure.headScale)})`,
      features: `translate(${n(look.x)} ${n(look.y)})`,
      eyes: `translate(0 3) scale(1 ${n(1 - 0.9 * pose.lid)}) translate(0 -3)`,
      armLead: limb(toddling ? shoulderX : -shoulderX, 11, arms.lead.upper),
      foreLead: limb(0, figure.arm.upper, arms.lead.fore),
      armTrail: limb(
        toddling ? -shoulderX : shoulderX + 3,
        11,
        arms.trail.upper,
      ),
      foreTrail: limb(0, figure.arm.upper, arms.trail.fore),
    },
  };
}

export type KidParts = Partial<
  Record<keyof KidAttributes["transform"], Element>
>;

export function collectKid(root: Element | null) {
  const parts: Record<string, Element> = {};
  root?.querySelectorAll("[data-rig]").forEach((el) => {
    parts[el.getAttribute("data-rig")!] = el;
  });
  return parts as KidParts;
}

export function poseKid(parts: KidParts, spec: KidSpec, pose: KidPose) {
  const { transform } = kidAttributes(spec, pose);
  (Object.keys(transform) as (keyof typeof transform)[]).forEach((part) =>
    parts[part]?.setAttribute("transform", transform[part]),
  );
}
