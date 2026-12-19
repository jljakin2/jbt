// The boys, as data. Everything about a boy's build follows from how tall he
// is, so a kid is a height, a shirt and a way of running; the rest of this
// file turns that into a figure and poses it.

export type KidSpec = {
  id: string;
  /** Standing height in centimetres. */
  height: number;
  /** How many of his own heads tall he is: fewer the younger he is. */
  heads: number;
  /** Fill of his T-shirt: one of the stage's palette variables. */
  top: string;
  /** A proper run, or a toddler's: arms out for balance, rocking side to side. */
  gait: "run" | "toddle";
  /** What he can come back dressed up as. */
  costume?: "dinosaur";
};

export const KIDS: KidSpec[] = [
  { id: "seven", height: 110, heads: 6, top: "var(--hero-eye)", gait: "run" },
  {
    id: "four",
    height: 94,
    heads: 5.5,
    top: "var(--hero-wife-gold)",
    gait: "run",
  },
  {
    id: "two",
    height: 80,
    heads: 4.75,
    top: "var(--hero-mug-teal)",
    gait: "toddle",
    costume: "dinosaur",
  },
];

// The picture is seen from Jeff's eyes, which are 120cm off the floor as he
// sits. The boys run behind his chair, where a centimetre is 3.7 stage
// units against about 4.4 for Jeff's own shoulders, and whatever is at his
// eye height stays level with his eyes. So the eldest, who stands as high
// as his father's waist, comes up to the end of Jeff's nose, and the desk
// hides all of them from about 63cm down: of the little one, all but his
// face.
const UNITS_PER_CM = 3.7;
const EYE_LEVEL = { y: 82, height: 120 };
/** The head every boy's head is scaled from, crown of his hair to chin. */
const HEAD = { top: -39, chin: 31 };
/**
 * Jeff's own head is drawn about a third bigger than life. Theirs are
 * drawn a little bigger than their head counts give, so they sit with his.
 */
const HEAD_DRAWN = 1.12;
/** How long the pool noodle is past the fist that holds it. */
const NOODLE = 118;

const round = (v: number) => Math.round(v * 100) / 100;
const n = (v: number) => String(round(v));
const mix = (from: number, to: number, by: number) => from + (to - from) * by;

/** Sizes of one boy's parts, in stage units, from his height. */
export function kidFigure(spec: KidSpec) {
  // 0 for the two year old, 1 for the seven year old.
  const grown = (spec.height - 80) / 30;
  // A head hardly grows between two and seven and everything below it
  // does: the little one's head is as wide as his shoulders, and his arms
  // only just reach over it.
  const head = ((spec.height * UNITS_PER_CM) / spec.heads) * HEAD_DRAWN;
  const headScale = head / (HEAD.chin - HEAD.top);
  const headTop = EYE_LEVEL.y + (EYE_LEVEL.height - spec.height) * UNITS_PER_CM;
  const neck = 3 + 3 * grown;
  return {
    grown,
    headScale,
    neck,
    /** Head centre above the base of the neck. */
    headY: -neck - HEAD.chin * headScale,
    /** Base of the neck, where his collar sits, when he stands straight. */
    neckY: headTop + head + neck,
    /** Half the width of him at the shoulders, as seen from where we are. */
    shoulder: 21.5 + 10 * grown,
    arm: {
      upper: 0.15 * spec.height * UNITS_PER_CM,
      fore: 0.125 * spec.height * UNITS_PER_CM,
      /** Thickness at the shoulder; the forearm is a little slimmer. */
      width: 15 + 2 * grown,
    },
    hand: 8 + 1.5 * grown,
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
  /** 0 as he is, 1 wide eyes and a round mouth. */
  scare: number;
  /** True once he has his costume on. */
  dressed: boolean;
  /** Where the arm he waves is in its wave, in turns. */
  wave: number;
};

export type KidAttributes = ReturnType<typeof kidAttributes>;

/** The transform of every moving part of one boy for a pose. */
export function kidAttributes(spec: KidSpec, pose: KidPose) {
  const figure = kidFigure(spec);
  const { effort, back, reach, laugh, scare, tuck } = pose;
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
    : (12 + 4 * reach) * effort + 1.5 * nod;
  const lift = (toddling ? 4 : 7 - figure.grown) * step;
  // The head stays nearer level than the body does, and turns with a look
  // back.
  const tilt =
    -lean * 0.6 + (toddling ? 2.5 * follow : 1.8 * nod) - 7 * back * effort;

  // Arm angles in degrees, each relative to its parent: 0 hangs straight
  // down and a negative angle is forward. A runner's elbows stay bent and
  // his arms pump in turn. The toddler runs with his hands in the air
  // either side of his head, where they show over the desk, and they wave
  // as he rocks. Reaching, the arms come up in front.
  const pump = 46 - 6 * figure.grown;
  const running = toddling
    ? {
        lead: { upper: -125 - 10 * follow, fore: -40 + 12 * follow },
        trail: { upper: 125 - 10 * follow, fore: 40 + 12 * follow },
      }
    : {
        lead: { upper: 8 - pump * swing, fore: -(88 + 16 * follow) },
        trail: { upper: 8 + pump * swing, fore: -(88 - 16 * follow) },
      };
  const reaching = {
    lead: { upper: -84 + 6 * follow, fore: -10 - 8 * follow },
    trail: { upper: -66 - 6 * follow, fore: -22 + 8 * follow },
  };
  // Tucked, his elbows are at his sides, no further back than his back is,
  // and his hands are up by his shoulders.
  const tucked = { upper: -4, fore: -152 };
  const angle = (side: "lead" | "trail", part: "upper" | "fore") =>
    mix(
      mix(
        running[side][part] * (part === "upper" ? 1 : effort),
        reaching[side][part],
        reach,
      ),
      tucked[part],
      tuck,
    );
  // Dressed up, the arm nearest us is up behind his head, clear of his
  // face, with the noodle in its fist, and the noodle flops about after
  // it. At the edge of the picture arm and noodle stand up over his head
  // whichever way he rocks, so neither is seen there without him.
  const wave = 2 * Math.PI * pose.wave;
  const loose = effort * (1 - tuck);
  const raised = {
    upper: mix(150 + 12 * Math.sin(wave) * effort, 174 - lean, tuck),
    fore: mix(26 + 16 * Math.sin(wave - 0.9) * effort, 14, tuck),
  };
  const whip = 20 * Math.sin(wave - 1.7) * loose;
  const flop = 24 * Math.sin(wave - 2.6) * loose;
  const grip = figure.arm.fore + figure.hand * 0.45 - 10;
  const tip = {
    x: NOODLE * Math.sin((whip * Math.PI) / 180),
    y: NOODLE * Math.cos((whip * Math.PI) / 180),
  };
  // His other hand is a claw, up in front of his face.
  const claw = {
    upper: mix(-118 + 8 * Math.sin(wave - 0.5) * effort, tucked.upper, tuck),
    fore: mix(-34, tucked.fore, tuck),
  };
  const arms = pose.dressed
    ? { lead: claw, trail: raised }
    : {
        lead: { upper: angle("lead", "upper"), fore: angle("lead", "fore") },
        trail: { upper: angle("trail", "upper"), fore: angle("trail", "fore") },
      };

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
      features: `translate(${n(4.5 - 10 * back)} ${n(1.5 - 2 * figure.grown - 1.5 * back)})`,
      brows: `translate(0 ${n(-2.5 * scare)})`,
      eyes: `translate(0 3) scale(${n(1 + 0.25 * scare)} ${n(1 - 0.45 * laugh + 0.3 * scare)}) translate(0 -3)`,
      mouth: `translate(0 14) scale(${n((1 + 0.3 * laugh) * (1 - 0.45 * scare))} ${n(0.75 + 0.6 * laugh + 0.4 * scare)}) translate(0 -14)`,
      armLead: limb(figure.shoulder * 0.5, shoulderY, arms.lead.upper),
      foreLead: limb(0, figure.arm.upper, arms.lead.fore),
      armTrail: limb(-figure.shoulder * 0.62, shoulderY + 1, arms.trail.upper),
      foreTrail: limb(0, figure.arm.upper, arms.trail.fore),
      tail: `rotate(${n(7 * follow)} -8 36)`,
    },
    /** The noodle, drawn from his fist in his forearm's own space. */
    noodle: `M0 ${n(grip)}Q${n(tip.x / 2 + flop)} ${n(grip + tip.y / 2)} ${n(tip.x)} ${n(grip + tip.y)}`,
    dressed: pose.dressed,
  };
}

export type KidRig = {
  parts: Partial<Record<keyof KidAttributes["transform"] | "noodle", Element>>;
  /** Everything he only has on when he is dressed up. */
  costume: Element[];
  dressed: boolean;
};

export function collectKid(root: Element | null): KidRig {
  const parts: Record<string, Element> = {};
  root?.querySelectorAll("[data-rig]").forEach((el) => {
    parts[el.getAttribute("data-rig")!] = el;
  });
  return {
    parts,
    costume: Array.from(root?.querySelectorAll("[data-costume]") ?? []),
    dressed: false,
  };
}

export function poseKid(rig: KidRig, spec: KidSpec, pose: KidPose) {
  const { transform, noodle, dressed } = kidAttributes(spec, pose);
  (Object.keys(transform) as (keyof typeof transform)[]).forEach((part) =>
    rig.parts[part]?.setAttribute("transform", transform[part]),
  );
  if (dressed) rig.parts.noodle?.setAttribute("d", noodle);
  if (dressed !== rig.dressed) {
    rig.costume.forEach((el) =>
      el.setAttribute("display", dressed ? "inline" : "none"),
    );
    rig.dressed = dressed;
  }
}
