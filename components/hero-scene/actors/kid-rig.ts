// The boys, as data. Everything about a boy's build follows from how tall he
// is, so a kid is a height, a shirt and a way of running; the rest of this
// file turns that into a figure and poses it.

export type KidSpec = {
  id: string;
  /** Standing height in centimetres. */
  height: number;
  /** Fill of his T-shirt: one of the stage's palette variables. */
  top: string;
  /** A proper run, or a toddler's: arms out for balance, rocking side to side. */
  gait: "run" | "toddle";
};

export const KIDS: KidSpec[] = [
  { id: "seven", height: 122, top: "var(--hero-eye)", gait: "run" },
  { id: "four", height: 102, top: "var(--hero-wife-gold)", gait: "run" },
  { id: "two", height: 87, top: "var(--hero-mug-teal)", gait: "toddle" },
];

// Jeff is drawn at 5.2 stage units to the centimetre, and his eyes are the
// height the picture is seen from. The boys run behind his chair, so they
// are four fifths of his scale and stand a little higher in the frame, as
// anything further off and below eye level does. Their feet would be at
// `FLOOR`; the desk hides them from about 65cm down.
const UNITS_PER_CM = 4.2;
const FLOOR = 565;
/** The head every boy's head is scaled from, hair included. */
const HEAD = { width: 60, top: -36, chin: 31 };

const round = (v: number) => Math.round(v * 100) / 100;
const n = (v: number) => String(round(v));
const mix = (from: number, to: number, by: number) => from + (to - from) * by;

/** Sizes of one boy's parts, in stage units, from his height. */
export function kidFigure(spec: KidSpec) {
  // 0 for the two year old, 1 for the seven year old.
  const grown = (spec.height - 87) / 35;
  // Heads hardly grow between two and seven; everything below them does. So
  // the little one's head is wider than his shoulders and the big one's is
  // not, which is most of what makes each look his age.
  const headScale = (55 + 3 * grown) / HEAD.width;
  const headTop = FLOOR - spec.height * UNITS_PER_CM;
  const neck = 5 + 4 * grown;
  return {
    grown,
    headScale,
    neck,
    /** Head centre above the base of the neck. */
    headY: -neck - HEAD.chin * headScale,
    /** Base of the neck, where his collar sits, when he stands straight. */
    neckY: headTop + (HEAD.chin - HEAD.top) * headScale + neck,
    /** Half the width of him at the shoulders, as seen from where we are. */
    shoulder: 22 + 15 * grown,
    arm: {
      upper: 55 + 29 * grown,
      fore: 44 + 20 * grown,
      /** Thickness at the shoulder; the forearm is a little slimmer. */
      width: 16 + 3 * grown,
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
  /** 0 looking where he is going, 1 looking back over his shoulder. */
  back: number;
  /** 0 arms running, 1 both hands out in front to catch someone. */
  reach: number;
  /** 0 arms as they are, 1 both tucked in against his chest. */
  tuck: number;
  /** 0 a smile, 1 laughing out loud. */
  laugh: number;
};

export type KidAttributes = ReturnType<typeof kidAttributes>;

/** The transform of every moving part of one boy for a pose. */
export function kidAttributes(spec: KidSpec, pose: KidPose) {
  const figure = kidFigure(spec);
  const { effort, back, reach, laugh } = pose;
  const turn = 2 * Math.PI * pose.stride;
  const toddling = spec.gait === "toddle";
  // The parts of a stride do not land together: the arms lead, the body
  // comes down on each step a moment later and the head nods after that.
  const swing = Math.sin(turn) * effort;
  const follow = Math.sin(turn - 0.5) * effort;
  const step = Math.sin(turn - 0.3) ** 2 * effort;
  const nod = Math.sin(2 * turn - 1.7) * effort;

  // A runner leans into it and leaves the ground twice a stride. A toddler
  // stays nearly upright and rocks from foot to foot instead. Reaching for
  // someone tips either of them further forward.
  const lean = toddling
    ? (4 + 5 * reach) * effort + 6 * swing
    : (15 + 4 * reach) * effort + 1.5 * nod;
  const lift = (toddling ? 4 : 8 - 2 * figure.grown) * step;
  // The head stays nearer level than the body does, and turns with a look
  // back.
  const tilt =
    -lean * 0.6 + (toddling ? 2.5 * follow : 1.8 * nod) - 7 * back * effort;

  // Arm angles in degrees, each relative to its parent: 0 hangs straight
  // down and a negative angle is forward. A runner's elbows stay bent and
  // his arms pump in turn. The toddler holds his out and up, and they wave
  // as he rocks. Reaching, the arms come up in front.
  const pump = 46 - 6 * figure.grown;
  const running = toddling
    ? {
        lead: { upper: -72 - 10 * follow, fore: -62 + 12 * follow },
        trail: { upper: 58 - 10 * follow, fore: 68 + 12 * follow },
      }
    : {
        lead: { upper: 8 - pump * swing, fore: -(88 + 16 * follow) },
        trail: { upper: 8 + pump * swing, fore: -(88 - 16 * follow) },
      };
  const reaching = {
    lead: { upper: -84 + 6 * follow, fore: -10 - 8 * follow },
    trail: { upper: -66 - 6 * follow, fore: -22 + 8 * follow },
  };
  // Tucked, his elbows are at his sides and his hands are up by his shoulders.
  const tucked = { upper: 14, fore: -158 };
  const angle = (side: "lead" | "trail", part: "upper" | "fore") =>
    mix(
      mix(
        running[side][part] * (part === "upper" ? 1 : effort),
        reaching[side][part],
        reach,
      ),
      tucked[part],
      pose.tuck,
    );

  const mirror = pose.direction === -1 ? "scale(-1 1)" : "";
  const limb = (x: number, y: number, degrees: number) =>
    `translate(${n(x)} ${n(y)}) rotate(${n(degrees)})`;
  // We see him from a little in front, so the shoulder of his leading arm
  // is the far one, tucked in behind his chest.
  const shoulderY = figure.shoulder * 0.3 + 3;

  return {
    figure,
    transform: {
      body: `translate(${n(pose.x)} ${n(figure.neckY - lift)}) ${mirror} rotate(${n(lean)})`,
      head: `translate(${n(2 + 2 * effort)} ${n(figure.headY)}) rotate(${n(tilt)}) scale(${n(figure.headScale)})`,
      features: `translate(${n(4.5 - 10 * back)} ${n(-0.5 - 1.5 * back)})`,
      eyes: `translate(0 3) scale(1 ${n(1 - 0.45 * laugh)}) translate(0 -3)`,
      mouth: `translate(0 14) scale(${n(1 + 0.3 * laugh)} ${n(0.75 + 0.6 * laugh)}) translate(0 -14)`,
      armLead: limb(figure.shoulder * 0.5, shoulderY, angle("lead", "upper")),
      foreLead: limb(0, figure.arm.upper, angle("lead", "fore")),
      armTrail: limb(
        -figure.shoulder * 0.62,
        shoulderY + 1,
        angle("trail", "upper"),
      ),
      foreTrail: limb(0, figure.arm.upper, angle("trail", "fore")),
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
