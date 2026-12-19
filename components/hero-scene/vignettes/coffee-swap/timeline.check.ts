// Plays the whole visit frame by frame, both ways round, and fails if she
// does something a person cannot, or something that shows as a flicker: a
// joint that jumps, a head that turns. Run it with:
//   npx esbuild components/hero-scene/vignettes/coffee-swap/timeline.check.ts --bundle --platform=node | node
import {
  ARM,
  FIST,
  HAIR_TOP,
  HEAD_SCALE,
  SCALE,
  rotate,
  shoulderOf,
} from "../../actors/wife-rig";
import { ENDS, MUG, STAGE, type Side } from "../../geometry";
import { CUES, DURATION, OFFSTAGE, STAND, poseAt } from "./timeline";

const FPS = 60;
/** Each run is played four times, starting a quarter of a frame apart. */
const PHASES = 4;
/** Shoulder to the middle of the fist with the arm straight. */
const REACH = SCALE * (ARM.upper + ARM.fore + FIST);
/** Half her head, and how far her hair reaches when it trails. */
const HEAD_HALF = 31 * HEAD_SCALE * SCALE;
const HAIR_REACH = 48 * SCALE;
/** Half the width of her arm at the shoulder and elbow, and of her hand. */
const ARM_HALF = [8.5, 8.5, 11].map((half) => half * SCALE);
/** From the handle's bar to the far side of the cup. */
const CUP_REACH = MUG.cx - MUG.handle.x + 20;
// How far in from where she is posed anything of her is drawn, measured off
// the page with two units to spare: her hair and the back of her top if she
// faced out, and her face when she faces in.
const DRAWN = { out: 67 * SCALE, in: 50 * SCALE };
/** Her arm is at the frame's edge until it is this far inside it. */
const CROSSING = 30;
/** Jeff notices her: his eyes start for her and are on her, in seconds. */
const NOTICE: [number, number] = [0.15, 0.4];
/** She stands at the desk, arm at work or at rest. */
const STANDS: [number, number] = [1.65, 4.2];
/** The two of them look at each other. */
const LOOK: [number, number] = [3, 3.95];
/** He is at his work again. */
const TYPES = 5.6;

const worst = {
  reachError: 0,
  spanMax: 0,
  spanMin: Infinity,
  handover: 0,
  headroom: Infinity,
  depthChange: 0,
  upperStep: 0,
  foreStep: 0,
  farStep: 0,
  fistStep: 0,
  elbowStep: 0,
  outermost: Infinity,
  lead: Infinity,
  look: Infinity,
};
const failures: string[] = [];

const upperAngleOf = (pose: ReturnType<typeof poseAt>) =>
  pose.root.lean + pose.arm.upper;

function joints(from: Side, t: number) {
  const pose = poseAt(t, from);
  const { root, arm } = pose;
  const shoulder = shoulderOf(root, pose.shoulder);
  const upperAngle = upperAngleOf(pose);
  const u = rotate({ x: 0, y: SCALE * ARM.upper * arm.shown }, upperAngle);
  const f = rotate(
    { x: 0, y: SCALE * (ARM.fore * arm.shown + FIST) },
    upperAngle + arm.fore,
  );
  const elbow = { x: shoulder.x + u.x, y: shoulder.y + u.y };
  const fist = { x: elbow.x + f.x, y: elbow.y + f.y };

  // How far she reaches each way along the desk, as blocked for its left.
  const head = rotate(
    { x: SCALE * pose.head.x, y: SCALE * pose.head.y },
    root.lean,
  );
  const facing = Math.sign(pose.headTurn) || 1;
  const points = [
    root.x + head.x + facing * HEAD_HALF,
    root.x + head.x - facing * HAIR_REACH,
    root.x - 55 * SCALE * root.width,
    root.x + 65 * SCALE * root.width,
    ...[shoulder, elbow, fist].flatMap((joint, i) => [
      joint.x - ARM_HALF[i],
      joint.x + ARM_HALF[i],
    ]),
    ...(pose.holding ? [pose.fist.x + CUP_REACH] : []),
  ];
  const reach = { from: Math.min(...points), to: Math.max(...points) };
  // The page has her until `ENDS.sight` out: how far in her head and body have
  // come, and how far in the arm and cup in front of the desk have.
  const body = Math.max(...points.slice(0, 4));
  const working = Math.max(...points.slice(4));
  return {
    pose,
    shoulder,
    elbow,
    fist,
    reach,
    lead: body - working,
    crossing: working > -ENDS.sight && working < CROSSING,
    inSight:
      Math.max(
        reach.to,
        root.x + DRAWN.out - (DRAWN.out - DRAWN.in) * Math.max(0, pose.turn),
      ) > -ENDS.sight,
  };
}

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const within = (t: number, [from, to]: readonly [number, number]) =>
  t >= from && t <= to;

(["right", "left"] as Side[]).forEach((from) => {
  for (let phase = 0; phase < PHASES; phase++) {
    let before: ReturnType<typeof joints> | null = null;
    let look = 0;
    for (let i = 0; i <= DURATION * FPS; i++) {
      const t = Math.min((i + phase / PHASES) / FPS, DURATION);
      const now = joints(from, t);
      const { pose, shoulder, elbow, fist, reach, inSight } = now;
      if (now.crossing) worst.lead = Math.min(worst.lead, now.lead);
      const at = `${from} ${t.toFixed(3)}`;

      // Forward kinematics from the solved angles must land on the target.
      // The arm is always drawn at its full length, so a target it cannot
      // reach would show as the fist missing it. The held mug is drawn from
      // the target, so the same number is how far its handle is from her
      // fist.
      const span = dist(shoulder, pose.fist) / REACH;
      if (inSight) {
        worst.reachError = Math.max(worst.reachError, dist(fist, pose.fist));
        worst.spanMax = Math.max(worst.spanMax, span);
        worst.spanMin = Math.min(worst.spanMin, span);
      }
      worst.headroom = Math.min(
        worst.headroom,
        pose.root.y + SCALE * (pose.head.y - HAIR_TOP * HEAD_SCALE),
      );

      if (pose.holding && pose.grip < 0.999)
        failures.push(`${at}: holding with an open hand`);
      // An empty hand never goes further in than the handle's loop, so it
      // is never in front of the cup.
      if (!pose.holding && pose.fist.x + ARM_HALF[2] > MUG.cx - 20)
        failures.push(`${at}: empty hand in front of the cup`);
      // She comes and goes by the side the cup stands on.
      if (pose.side !== from) failures.push(`${at}: changed sides`);

      if (OFFSTAGE.some((gone) => within(t, gone)) && inSight)
        failures.push(`${at}: still in the picture`);

      if (within(t, STANDS)) {
        worst.outermost = Math.min(worst.outermost, reach.from);
        if (
          pose.root.x -
            152 * SCALE * Math.sin((pose.root.lean * Math.PI) / 180) !==
          STAND.x
        )
          failures.push(`${at}: off her mark`);
      }

      // She faces him the whole time: nothing of her turns.
      if (
        before &&
        (pose.turn !== before.pose.turn ||
          pose.headTurn !== before.pose.headTurn ||
          pose.look.x !== before.pose.look.x ||
          pose.look.y !== before.pose.look.y ||
          pose.head.tilt !== before.pose.head.tilt)
      )
        failures.push(`${at}: she turns`);

      // The look: her face and her eyes are toward him and she is smiling;
      // his eyes and his head are toward her.
      const mutual =
        pose.headTurn >= 0.39 &&
        pose.look.x >= 0.9 &&
        pose.smile > 0.8 &&
        pose.jeff.gaze.x <= -8.4 &&
        pose.jeff.tilt <= -5.9;
      if (mutual) look++;
      if (within(t, LOOK) && !mutual)
        failures.push(`${at}: not looking at each other`);
      // He has not moved before he notices her, and is looking at her after.
      const { gaze, tilt } = pose.jeff;
      if (t < NOTICE[0] && (gaze.x || gaze.y || tilt))
        failures.push(`${at}: Jeff moves before he notices her`);
      if (within(t, [NOTICE[1], 2]) && (gaze.x > -5.9 || tilt > -2.9))
        failures.push(`${at}: Jeff has not noticed her`);
      // Jeff's arms are never asked for anything, and he types again after.
      if (pose.jeff.typing !== (t < NOTICE[0] || t >= TYPES))
        failures.push(`${at}: typing out of turn`);

      if (before && (inSight || before.inSight)) {
        // Her arm changes from in front of the desk to behind it only
        // while all of it is above the desk's top: her elbow, her fist and
        // the ends of her fingers.
        if (pose.behind !== before.pose.behind) {
          const along = upperAngleOf(pose) + pose.arm.fore;
          const tips = rotate(
            { x: 0, y: SCALE * (4.7 + 23 * (1 - 0.8 * pose.grip)) },
            along,
          );
          worst.depthChange = Math.max(
            worst.depthChange,
            elbow.y + ARM_HALF[1] - STAGE.deskTop,
            fist.y + ARM_HALF[2] - STAGE.deskTop,
            fist.y + tips.y - STAGE.deskTop,
          );
        }

        // No joint goes further in a frame than a fast move would take it.
        worst.upperStep = Math.max(
          worst.upperStep,
          Math.abs(pose.arm.upper - before.pose.arm.upper),
        );
        worst.foreStep = Math.max(
          worst.foreStep,
          Math.abs(pose.arm.fore - before.pose.arm.fore),
        );
        worst.farStep = Math.max(
          worst.farStep,
          Math.abs(pose.far.upper - before.pose.far.upper),
          Math.abs(pose.far.fore - before.pose.far.fore),
        );
        worst.fistStep = Math.max(worst.fistStep, dist(fist, before.fist));
        worst.elbowStep = Math.max(worst.elbowStep, dist(elbow, before.elbow));
      }
      before = now;
    }
    worst.look = Math.min(worst.look, look / FPS);
  }

  // As she lets go the held mug must be exactly where the desk draws it.
  const { pose } = joints(from, CUES.setDown);
  worst.handover = Math.max(worst.handover, dist(pose.fist, MUG.handle));

  // He is left as he was found.
  [0, DURATION].forEach((t) => {
    const { jeff } = poseAt(t, from);
    if (jeff.gaze.x || jeff.gaze.y || jeff.tilt || jeff.lift || !jeff.typing)
      failures.push(`${from} ${t}: Jeff is not at his work`);
  });
});

const limits: [keyof typeof worst, string, (v: number) => boolean][] = [
  [
    "reachError",
    "fist, and the held mug's handle, to its target (units)",
    (v) => v < 0.01,
  ],
  ["spanMax", "shoulder to fist, most (of the arm's length)", (v) => v < 0.995],
  ["spanMin", "shoulder to fist, least (of the arm's length)", (v) => v > 0.4],
  [
    "handover",
    "mug off its resting place as she lets go (units)",
    (v) => v < 0.01,
  ],
  [
    "headroom",
    "top of her hair below the top of the frame (units)",
    (v) => v >= 0,
  ],
  [
    "depthChange",
    "her arm below the desk's top as it goes behind it (units)",
    (v) => v <= 1,
  ],
  ["upperStep", "upper arm, most in one frame (deg)", (v) => v <= 6],
  ["foreStep", "forearm, most in one frame (deg)", (v) => v <= 10],
  ["farStep", "other arm, most in one frame (deg)", (v) => v <= 3],
  ["fistStep", "fist travel in one frame (units)", (v) => v <= 6 * SCALE],
  ["elbowStep", "elbow travel in one frame (units)", (v) => v <= 6 * SCALE],
  [
    "outermost",
    "her outermost point, while she stands, from where the page starts to fade her (units)",
    (v) => v >= -6,
  ],
  [
    "lead",
    "her head or body further in than her arm and cup at the frame's edge (units)",
    (v) => v >= 4,
  ],
  ["look", "the two of them looking at each other (s)", (v) => v >= 0.9],
];
if (DURATION < 5.5 || DURATION > 6.5)
  failures.push(`the visit takes ${DURATION}s`);

limits.forEach(([key, label, ok]) => {
  const pass = ok(worst[key]);
  if (!pass) failures.push(label);
  console.log(`${pass ? "ok  " : "FAIL"} ${label}: ${worst[key].toFixed(3)}`);
});
console.log(
  `mark ${STAND.x}, mug ${MUG.cx}, handle ${MUG.handle.x}, stage ${STAGE.width} wide`,
);
failures.slice(0, 30).forEach((f) => console.log(`FAIL ${f}`));
process.exit(failures.length ? 1 : 0);
