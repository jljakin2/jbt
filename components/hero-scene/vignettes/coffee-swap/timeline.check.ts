// Samples the whole swap, both ways round, and fails if her arm or the mug
// ever does something an arm or a mug cannot. Run it with:
//   npx esbuild components/hero-scene/vignettes/coffee-swap/timeline.check.ts --bundle --platform=node | node
import {
  ARM,
  FIST,
  HAIR_TOP,
  HEAD_SCALE,
  rotate,
  shoulderOf,
  TURNED_FROM,
} from "../../actors/wife-rig";
import { MUG, PAINTED, STAGE, type Side } from "../../geometry";
import {
  CUES,
  DURATION,
  HALF_WIDTH,
  OFFSTAGE,
  RETURN_AT,
  poseAt,
  stageX,
} from "./timeline";

const FPS = 240;
/** Shoulder to the middle of the fist with the arm straight. */
const REACH = ARM.upper + ARM.fore + FIST;
const FACE_HALF_WIDTH = 31 * HEAD_SCALE;
/** Stretches of each run where she stands still at the desk. */
const HOLDS: [number, number][] = [
  [1.37, 1.44],
  [RETURN_AT + 1.56, RETURN_AT + 1.9],
  [RETURN_AT + 2.32, RETURN_AT + 2.5],
];
/** The whole of each time she stands at the desk, arm at work or at rest. */
const STANDS: [number, number][] = [
  [1.3, 1.78],
  [RETURN_AT + 1.3, RETURN_AT + 2.55],
];
/** Past this she is beyond the wall's paint, and so out of sight. */
const IN_SIGHT = PAINTED;
/** Half the width of her arm at the shoulder and elbow, and of her hand. */
const ARM_HALF_WIDTH = [8.5, 8.5, 11];

const worst = {
  reachError: 0,
  spanMax: 0,
  spanMin: Infinity,
  restSpan: Infinity,
  elbowMin: Infinity,
  elbowMax: -Infinity,
  handover: 0,
  fistStep: 0,
  elbowStep: 0,
  faceInset: Infinity,
  armInset: Infinity,
  headroom: Infinity,
  away: 0,
};
const failures: string[] = [];

function joints(from: Side, t: number) {
  const pose = poseAt(t, from);
  const { root, arm } = pose;
  const shoulder = shoulderOf(root, pose.shoulder);
  const upperAngle = root.lean + arm.upper;
  const u = rotate({ x: 0, y: ARM.upper }, upperAngle);
  const f = rotate({ x: 0, y: ARM.fore + FIST }, upperAngle + arm.fore);
  const elbow = { x: shoulder.x + u.x, y: shoulder.y + u.y };
  const fist = { x: elbow.x + f.x, y: elbow.y + f.y };
  return { pose, shoulder, elbow, fist };
}

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

(["right", "left"] as Side[]).forEach((from) => {
  let before: ReturnType<typeof joints> | null = null;
  let awayFrames = 0;
  for (let i = 0; i <= DURATION * FPS; i++) {
    const t = i / FPS;
    const now = joints(from, t);
    const { pose, shoulder, elbow, fist } = now;

    // Forward kinematics from the solved angles must land on the target. The
    // arm is always drawn at its full length, so a target it cannot reach, or
    // one that folds it flat, would show as the fist missing it. The held mug
    // is drawn from the target, so the same number is how far its handle is
    // from her fist.
    worst.reachError = Math.max(worst.reachError, dist(fist, pose.fist));
    const span = dist(shoulder, pose.fist) / REACH;
    worst.spanMax = Math.max(worst.spanMax, span);
    worst.spanMin = Math.min(worst.spanMin, span);
    const [restFrom, restTo] = HOLDS[2];
    if (t >= restFrom + 0.05 && t <= restTo - 0.1)
      worst.restSpan = Math.min(worst.restSpan, span);
    // Going, her elbow bends the other way; either way it must bend.
    worst.elbowMin = Math.min(worst.elbowMin, -Math.abs(pose.arm.fore));
    worst.elbowMax = Math.max(worst.elbowMax, -Math.abs(pose.arm.fore));
    worst.headroom = Math.min(
      worst.headroom,
      pose.root.y + pose.head.y - HAIR_TOP * HEAD_SCALE,
    );

    if (pose.holding && pose.grip < 0.999)
      failures.push(`${from} ${t}: holding with an open hand`);

    // An empty hand never goes further in than the handle, so it is never
    // in front of the cup.
    if (!pose.holding && pose.fist.x > MUG.handle.x + 0.5)
      failures.push(`${from} ${t}: empty hand in front of the cup`);

    // The desk is bare from when she lifts the cup until she sets the fresh
    // one down, and for part of that she is out of the picture as well.
    const nearEdge = stageX(pose.root.x + HALF_WIDTH, pose.side);
    const inSight = nearEdge > -IN_SIGHT && nearEdge < STAGE.width + IN_SIGHT;
    if (!inSight && t > CUES.pickUp && t < CUES.setDown)
      worst.away = Math.max(worst.away, ++awayFrames / FPS);

    // She comes and goes by the side the cup stands on.
    if (pose.side !== from) failures.push(`${from} ${t}: changed sides`);

    // Out of the picture she is put back where the second half starts, so
    // her hand only has to move smoothly while she can be seen.
    if (before && inSight) {
      worst.fistStep = Math.max(worst.fistStep, dist(fist, before.fist));
      // Her elbow changes sides in the one frame she is redrawn turned
      // away, and at no other time.
      const redrawn =
        before.pose.turn > -TURNED_FROM !== pose.turn > -TURNED_FROM;
      if (!redrawn)
        worst.elbowStep = Math.max(worst.elbowStep, dist(elbow, before.elbow));
    }
    before = now;

    if (HOLDS.some(([a, b]) => t >= a && t <= b)) {
      const head = rotate(pose.head, pose.root.lean);
      const centre = stageX(pose.root.x + head.x, pose.side);
      const inset = Math.min(
        centre - FACE_HALF_WIDTH + IN_SIGHT,
        STAGE.width + IN_SIGHT - (centre + FACE_HALF_WIDTH),
      );
      worst.faceInset = Math.min(worst.faceInset, inset);
    }

    // Her working arm is the one nearest the edge of the frame. While she
    // stands at the desk none of it may be in the soft edge, or it shows as
    // an arm in pieces.
    if (STANDS.some(([a, b]) => t >= a && t <= b)) {
      [shoulder, elbow, fist].forEach((joint, i) => {
        const x = stageX(joint.x, pose.side);
        worst.armInset = Math.min(
          worst.armInset,
          x - ARM_HALF_WIDTH[i] + IN_SIGHT,
          STAGE.width + IN_SIGHT - (x + ARM_HALF_WIDTH[i]),
        );
      });
    }
  }

  // At each handover the held mug must be exactly where the desk draws it.
  [CUES.pickUp, CUES.setDown].forEach((t) => {
    const { pose } = joints(from, t);
    worst.handover = Math.max(worst.handover, dist(pose.fist, MUG.handle));
  });

  // She starts and ends out of the picture.
  [...OFFSTAGE, DURATION].forEach((t) => {
    const { root, side } = poseAt(t, from);
    const nearEdge = stageX(root.x + HALF_WIDTH, side);
    if (nearEdge > -IN_SIGHT && nearEdge < STAGE.width + IN_SIGHT)
      failures.push(`${from} ${t}: still in the picture`);
  });
});

const limits: [keyof typeof worst, string, (v: number) => boolean][] = [
  [
    "reachError",
    "fist, and the held mug's handle, to its target (units)",
    (v) => v < 0.01,
  ],
  ["spanMax", "shoulder to fist, most (of the arm's length)", (v) => v < 0.99],
  ["spanMin", "shoulder to fist, least (of the arm's length)", (v) => v > 0.4],
  [
    "restSpan",
    "shoulder to fist with her arm at her side after the set-down",
    (v) => v >= 0.9,
  ],
  ["elbowMin", "elbow bend, most (deg)", (v) => v > -150],
  ["elbowMax", "elbow bend, least (deg)", (v) => v < -5],
  [
    "handover",
    "mug off its resting place at a handover (units)",
    (v) => v < 0.01,
  ],
  ["fistStep", `fist travel per 1/${FPS}s (units)`, (v) => v < 1.5],
  ["elbowStep", `elbow travel per 1/${FPS}s (units)`, (v) => v < 1.5],
  ["faceInset", "face clear of the soft edge at holds (units)", (v) => v >= 0],
  [
    "armInset",
    "working arm clear of the soft edge while she stands (units)",
    (v) => v >= 0,
  ],
  [
    "headroom",
    "top of her hair below the top of the frame (units)",
    (v) => v >= 0,
  ],
  ["away", "out of the picture between the two halves (s)", (v) => v <= 1],
];
if (DURATION > 8) failures.push(`the swap takes ${DURATION}s`);

limits.forEach(([key, label, ok]) => {
  const pass = ok(worst[key]);
  if (!pass) failures.push(label);
  console.log(`${pass ? "ok  " : "FAIL"} ${label}: ${worst[key].toFixed(3)}`);
});
console.log(`mug top ${MUG.top}, ${2 * (DURATION * FPS + 1)} samples`);
failures.forEach((f) => console.log(`FAIL ${f}`));
process.exit(failures.length ? 1 : 0);
