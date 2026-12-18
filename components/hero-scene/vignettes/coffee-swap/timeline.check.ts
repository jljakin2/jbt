// Samples the whole swap, both ways round, and fails if her arm or the mug
// ever does something an arm or a mug cannot. Run it with:
//   npx esbuild components/hero-scene/vignettes/coffee-swap/timeline.check.ts --bundle --platform=node | node
import {
  ARM,
  GRIP,
  HAIR_TOP,
  HEAD_SCALE,
  rotate,
  shoulderOf,
} from "../../actors/wife-rig";
import { EDGE_FADE, MUG, STAGE, type Side } from "../../geometry";
import { CUES, DURATION, OFFSTAGE, poseAt, stageX } from "./timeline";

const FPS = 240;
const FACE_HALF_WIDTH = 31 * HEAD_SCALE;
/** Stretches of each run where she stands still at the desk. */
const HOLDS: [number, number][] = [
  [1.85, 2.05],
  [5.3 + 1.9, 5.3 + 2.75],
  [5.3 + 3.3, 5.3 + 3.9],
];

const worst = {
  reachError: 0,
  shortest: Infinity,
  lengthStep: 0,
  elbowMin: Infinity,
  elbowMax: -Infinity,
  mugOffset: 0,
  mugTilt: 0,
  handover: 0,
  wristStep: 0,
  elbowStep: 0,
  faceInset: Infinity,
  headroom: Infinity,
};
const failures: string[] = [];

function joints(from: Side, t: number) {
  const pose = poseAt(t, from);
  const { root, arm } = pose;
  const shoulder = shoulderOf(root);
  const upperAngle = root.lean + arm.upper;
  const foreAngle = upperAngle + arm.fore;
  const u = rotate({ x: 0, y: arm.upperLength }, upperAngle);
  const f = rotate({ x: 0, y: arm.foreLength }, foreAngle);
  const elbow = { x: shoulder.x + u.x, y: shoulder.y + u.y };
  const wrist = { x: elbow.x + f.x, y: elbow.y + f.y };
  return { pose, elbow, wrist, handAngle: foreAngle + arm.hand };
}

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

(["right", "left"] as Side[]).forEach((from) => {
  let before: ReturnType<typeof joints> | null = null;
  for (let i = 0; i <= DURATION * FPS; i++) {
    const t = i / FPS;
    const now = joints(from, t);
    const { pose, elbow, wrist, handAngle } = now;

    // Forward kinematics from the solved angles must land on the target.
    worst.reachError = Math.max(worst.reachError, dist(wrist, pose.wrist));
    // Both bones are drawn shorter together when the arm comes toward us.
    worst.shortest = Math.min(worst.shortest, pose.arm.upperLength / ARM.upper);
    worst.headroom = Math.min(
      worst.headroom,
      pose.root.y + pose.head.y - HAIR_TOP * HEAD_SCALE,
    );
    worst.elbowMin = Math.min(worst.elbowMin, pose.arm.fore);
    worst.elbowMax = Math.max(worst.elbowMax, pose.arm.fore);

    if (pose.holding) {
      // The mug is drawn from the asked-for wrist and hand angle; the hand is
      // drawn from the solved joints. Its rim must sit where the hand is.
      const rim = { x: MUG.cx - GRIP.x, y: MUG.top - GRIP.y };
      const drawn = rotate(rim, pose.handAngle);
      const held = rotate(rim, handAngle);
      worst.mugOffset = Math.max(
        worst.mugOffset,
        dist(
          { x: pose.wrist.x + drawn.x, y: pose.wrist.y + drawn.y },
          { x: wrist.x + held.x, y: wrist.y + held.y },
        ),
      );
      worst.mugTilt = Math.max(worst.mugTilt, Math.abs(pose.handAngle));
      if (pose.grip < 0.999)
        failures.push(`${from} ${t}: holding with an open hand`);
    }

    if (before) {
      if (before.pose.side === pose.side) {
        worst.wristStep = Math.max(worst.wristStep, dist(wrist, before.wrist));
        worst.elbowStep = Math.max(worst.elbowStep, dist(elbow, before.elbow));
        worst.lengthStep = Math.max(
          worst.lengthStep,
          Math.abs(pose.arm.upperLength - before.pose.arm.upperLength),
        );
      } else {
        // She changes sides only while out of the picture.
        [before, now].forEach(({ pose: p }) => {
          const nearEdge = stageX(p.root.x - 76, p.side);
          if (nearEdge > 0 && nearEdge < STAGE.width)
            failures.push(`${from} ${t}: changed sides in view`);
        });
      }
    }
    before = now;

    if (HOLDS.some(([a, b]) => t >= a && t <= b)) {
      const head = rotate(pose.head, pose.root.lean);
      const centre = stageX(pose.root.x + head.x, pose.side);
      const inset = Math.min(
        centre - FACE_HALF_WIDTH - EDGE_FADE,
        STAGE.width - EDGE_FADE - (centre + FACE_HALF_WIDTH),
      );
      worst.faceInset = Math.min(worst.faceInset, inset);
    }
  }

  // At each handover the held mug must be exactly where the desk draws it.
  [CUES.pickUp, CUES.setDown].forEach((t) => {
    const { pose } = joints(from, t);
    worst.handover = Math.max(
      worst.handover,
      dist(pose.wrist, GRIP),
      Math.abs(pose.handAngle),
    );
  });

  // She starts and ends out of the picture.
  [...OFFSTAGE, DURATION].forEach((t) => {
    const { root, side } = poseAt(t, from);
    const nearEdge = stageX(root.x - 76, side);
    if (nearEdge > 0 && nearEdge < STAGE.width)
      failures.push(`${from} ${t}: still in the picture`);
  });
});

const limits: [keyof typeof worst, string, (v: number) => boolean][] = [
  ["reachError", "wrist to its target (units)", (v) => v < 0.01],
  ["shortest", "arm drawn shortest (of its length)", (v) => v >= 0.5],
  [
    "lengthStep",
    `upper arm length change per 1/${FPS}s (units)`,
    (v) => v < 0.9,
  ],
  ["elbowMin", "elbow bend, most (deg)", (v) => v > -150],
  ["elbowMax", "elbow bend, least (deg)", (v) => v < -5],
  ["mugOffset", "mug rim against the hand while held (units)", (v) => v < 0.01],
  ["mugTilt", "mug tilt while held (deg)", (v) => v <= 4],
  [
    "handover",
    "mug off its resting place at a handover (units, deg)",
    (v) => v < 0.01,
  ],
  ["wristStep", `wrist travel per 1/${FPS}s (units)`, (v) => v < 1.5],
  ["elbowStep", `elbow travel per 1/${FPS}s (units)`, (v) => v < 1.5],
  ["faceInset", "face inside the soft edge at holds (units)", (v) => v >= 0],
  [
    "headroom",
    "top of her hair below the top of the frame (units)",
    (v) => v >= 0,
  ],
];

limits.forEach(([key, label, ok]) => {
  const pass = ok(worst[key]);
  if (!pass) failures.push(label);
  console.log(`${pass ? "ok  " : "FAIL"} ${label}: ${worst[key].toFixed(3)}`);
});
console.log(`mug top ${MUG.top}, ${2 * (DURATION * FPS + 1)} samples`);
failures.forEach((f) => console.log(`FAIL ${f}`));
process.exit(failures.length ? 1 : 0);
