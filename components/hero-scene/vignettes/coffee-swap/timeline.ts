import {
  HEAD_SWAP,
  shoulderOf,
  solveArm,
  TURNED_WIDTH,
  type WifePose,
} from "../../actors/wife-rig";
import { MIRROR_X, MUG, type Side } from "../../geometry";

// The coffee swap as a function of time, at the pace of someone in no hurry
// in her own house. She walks on at the mug's side, takes the finished cup
// by its handle and is gone with it; the desk is bare for a breath; she is
// back the same way with a fresh one, sets it down, and the two of them look
// at each other before she goes. Everything is blocked once, for the left
// of the desk, and mirrored for the right. The cup's handle is on the
// outside, which is the side she comes from, so her hand reaches it without
// crossing the cup.
//
// Her head and her body turn separately, the head first, and each turn is
// spread evenly over long enough to be seen as one. Her head has a drawing
// for each view, which change over under a blink. Nothing of her changes
// depth, and her elbow bends the same way throughout.

export const DURATION = 9.4;

/**
 * Moments the mug changes: into her hand, for the fresh one while she is out
 * of sight, and onto the desk.
 */
export const CUES = {
  pickUp: 2.05,
  refill: 4.18,
  setDown: 6.3,
} as const;

/** When she is out of the picture: before, between her visits, and after. */
export const OFFSTAGE = [
  [0, 0],
  [4, 4.35],
  [9.35, DURATION],
] as const;

// Where she stands at the desk: behind the cup, with her outer arm well
// inside the picture and the cup's handle in front of her outer hand.
export const STAND = { x: 83.5, y: 133 };
// Where her hips are when the page has all of her: facing in, with her
// arm and a cup ahead of her, and facing out.
const OFF = { in: -106, out: -75 };
/** From the base of her neck down to her hips, which is where she bends. */
const HIP = 152;
/** Steps she takes each way, the last of them landing her at the desk. */
const STEPS = { in: 3, out: 2.5 };
/** How long her walk takes to slow to a stop, and to get going. */
const SLOWING = 0.5;
const GATHERING = 0.4;
/** How far her body rises between one footfall and the next. */
const BOB = 9;
/** How far she leans into her walk, in degrees. */
const INTO = 5;
/** Degrees her other arm swings either way, and its hang at rest. */
const ARM_SWING = 8;
const FAR_HANG = { upper: -3, fore: -4 };
/** Her resting face: lips closed, with the corners just turned up. */
const AT_EASE = 0.32;

// Her fist relative to the shoulder when the arm is not working at the desk:
// hanging straight at her side; bringing a full cup, held by its handle at
// her waist; and taking an empty one away at arm's length.
const HANG = { x: -6, y: 106 };
const CARRY_IN = { x: 30, y: 54 };
const CARRY_OUT = { x: -2, y: 106 };
const CARRY_TUCK = 12;
/** How far her empty hand swings ahead of and behind where it hangs. */
const HAND_SWING = 15;
/** How much of each step's rise her arm takes up to keep a full cup level. */
const STEADY = 0.85;
/** How far she bends over the cup, and how far that drops her shoulder. */
const BOW = 9;
const SHOULDER_DROP = 5;
/** Square to the desk she is still turned a little toward the cup. */
const AT_DESK = 0.12;
/** How far the steam of a carried cup trails at a walk, in degrees. */
const STEAM_TRAIL = 8;

type Ease = (u: number) => number;
const linear: Ease = (u) => u;

function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const at = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (u) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 16; i++) {
      const middle = (low + high) / 2;
      if (at(x1, x2, middle) < u) low = middle;
      else high = middle;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

/** Quick away and long into the stop: a reach, a lift, a glance. */
const out = bezier(0.23, 1, 0.32, 1);
/** How fast that one starts, as a multiple of its average speed. */
const OUT_START = 1 / 0.23;
/** Slow at both ends: a head that tilts, a body that straightens. */
const inOut = bezier(0.77, 0, 0.175, 1);
/** The same with less of a wait before it moves. */
const soft = bezier(0.45, 0, 0.55, 1);

/** A value held at each key and eased from the previous one. */
type Key = [time: number, value: number, ease?: Ease];

function track(keys: Key[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ease = inOut] = keys[i];
    if (t < t1) {
      const [t0, v0] = keys[i - 1];
      return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, most: number) => Math.max(-most, Math.min(most, v));

// A walk at one speed that takes its last `tail` seconds to stop: how much
// of the way she has gone, and how much of a full stride she is taking.
function arriving(s: number, length: number, tail: number) {
  const speed = 1 / (length - tail + tail / OUT_START);
  const steady = length - tail;
  if (s <= 0) return { gone: 0, stride: 1 };
  if (s < steady) return { gone: speed * s, stride: 1 };
  if (s >= length) return { gone: 1, stride: 0 };
  const u = (s - steady) / tail;
  return {
    gone: speed * steady + (1 - speed * steady) * out(u),
    // Her stride shortens evenly, which is gentler than her speed falls.
    stride: (1 - u) * (1 + u),
  };
}

/** Where she is, and where in her stride, at one moment. */
type Walk = {
  /** Her hips along the desk. */
  x: number;
  /** How far the step she is on has lifted her. */
  rise: number;
  /** -1 to 1: her working arm swung behind her, or ahead. */
  swing: number;
  /** Which way she is heading, scaled by how fast: 0 when she stands. */
  heading: number;
};

/** She walks on, stands at the desk and walks off, twice. */
const VISITS = [
  { on: 0, at: 1.6, leave: 2.7, off: 4 },
  { on: 4.35, at: 5.95, leave: 8.1, off: 9.35 },
] as const;

// Her feet keep time, so her steps shorten as she slows. A whole number of
// steps is a footfall, where she is lowest; half way to the next her leg
// passes under her and she is highest.
function walk(t: number): Walk {
  // She is moved further out before she turns round for her second visit.
  const visit = VISITS[t < CUES.refill - 0.01 ? 0 : 1];
  if (t < visit.at) {
    const length = visit.at - visit.on;
    const { gone, stride } = arriving(t - visit.on, length, SLOWING);
    // Counted back from an even footfall, which has her working hand behind
    // her on the last step in, clear of the cup.
    const step =
      2 * Math.ceil(STEPS.in / 2) - (STEPS.in * (visit.at - t)) / length;
    return {
      x: lerp(OFF.in, STAND.x, gone),
      rise: BOB * (0.4 + 0.6 * stride) * Math.sin(Math.PI * step) ** 2,
      swing: stride * Math.sin(Math.PI * step),
      heading: stride,
    };
  }
  if (t < visit.leave) return { x: STAND.x, rise: 0, swing: 0, heading: 0 };
  const length = visit.off - visit.leave;
  const { gone, stride } = arriving(visit.off - t, length, GATHERING);
  const step = (STEPS.out * (t - visit.leave)) / length;
  return {
    x: lerp(OFF.out, STAND.x, gone),
    rise: BOB * (0.4 + 0.6 * stride) * Math.sin(Math.PI * step) ** 2,
    swing: stride * Math.sin(Math.PI * step),
    heading: -stride,
  };
}

// Her hair trails the way she has come, and swings on past her when she
// stops.
const HAIR_LAG = 0.1;
function hairTrail(t: number) {
  const now = walk(t).x;
  const late = walk(t - HAIR_LAG).x;
  return clamp(0.2 * (late - now) + 0.1 * (late - walk(t - 2 * HAIR_LAG).x), 7);
}

// Her arms swing against each other as she walks. The other arm is posed by
// its angles, outward positive, and its elbow gives as it comes forward.
function farArm({ swing, heading }: Walk) {
  const way = Math.sign(heading);
  const forward = -swing;
  return {
    upper: FAR_HANG.upper + way * ARM_SWING * forward,
    fore:
      FAR_HANG.fore + way * (5 + 12 * Math.max(0, forward)) * Math.abs(heading),
  };
}

/** How far round to him her head is for the look. */
const LOOKING = 0.4;
// Which way her head faces, and then her body, four frames behind it. Each
// turn is even from end to end: it is the lean and the tilt that ease.
const HEAD_TURN: Key[] = [
  [1.09, 1],
  [1.62, AT_DESK, linear],
  [2.55, AT_DESK],
  [3, -1, linear],
  [CUES.refill - 0.01, -1],
  [CUES.refill, 1, linear],
  [5.46, 1],
  [6.03, AT_DESK, linear],
  [6.36, AT_DESK],
  [6.85, LOOKING, linear],
  [7.87, LOOKING],
  [8.4, -1, linear],
];
const BODY_TURN: Key[] = [
  [1.38, 1],
  [1.79, AT_DESK, linear],
  [2.64, AT_DESK],
  [3.12, -1, linear],
  [CUES.refill - 0.01, -1],
  [CUES.refill, 1, linear],
  [5.71, 1],
  [6.15, AT_DESK, linear],
  [6.41, AT_DESK],
  [6.92, 0.3, linear],
  [8.01, 0.3],
  [8.5, -1, linear],
];

// She blinks as her head's drawing changes: two frames to shut, one shut,
// three to open.
const FRAME = 1 / 60;
const BLINKS = (() => {
  const blinks: number[] = [];
  for (let t = 0; t < DURATION; t += FRAME / 4) {
    const turned = Math.abs(track(HEAD_TURN, t)) >= HEAD_SWAP;
    const next = Math.abs(track(HEAD_TURN, t + FRAME / 4)) >= HEAD_SWAP;
    if (turned !== next && Math.abs(t - CUES.refill) > 0.1) blinks.push(t);
  }
  return blinks;
})();

function lid(t: number) {
  return Math.max(
    0,
    ...BLINKS.map((blink) =>
      track(
        [
          [blink - 2.5 * FRAME, 0],
          [blink - 0.5 * FRAME, 1, linear],
          [blink + FRAME, 1],
          [blink + 4 * FRAME, 0, linear],
        ],
        t,
      ),
    ),
  );
}

/** How Jeff takes it, for a mug on his left: he looks, and his head goes. */
export type JeffReacts = {
  gaze: { x: number; y: number };
  tilt: number;
  lift: number;
  typing: boolean;
};

/** Where his eyes go for her face, and for the cup on the desk. */
const HER = { x: -8.5, y: -1.2 };
const CUP = { x: -5.5, y: 2.4 };
/** He notices her as she comes in: when his eyes start for her. */
const NOTICES = 0.15;
/** He types while she is away for the fresh cup, and again as she goes. */
const TYPES = [3.61, 4.67, 9.26];

function jeffAt(t: number): JeffReacts {
  const gaze = (her: number, cup: number) =>
    track(
      [
        [NOTICES, 0],
        [NOTICES + 0.14, her, out],
        [2, her],
        // His eyes follow her hand to the cup, and come back up to her.
        [2.12, cup, out],
        [2.25, cup],
        [2.37, her, out],
        // He watches her until she has turned to go.
        [3.29, her],
        [3.44, 0, out],
        // She is a step into the room before he looks up again.
        [4.67, 0],
        [4.83, her, out],
        [6.05, her],
        [6.17, cup, out],
        [6.41, cup],
        [6.53, her, out],
        // He watches her go, then the cup, then the screen.
        [8.8, her],
        [8.92, cup, out],
        [9.12, cup],
        [9.24, 0, out],
      ],
      t,
    );
  const head = (first: number, look: number) =>
    track(
      [
        // His head comes round after his eyes.
        [NOTICES + 0.02, 0],
        [NOTICES + 0.3, first],
        [3.29, first],
        [3.81, 0],
        [4.67, 0],
        [5.18, first],
        [6.41, first],
        [6.81, look],
        [8.8, look],
        [9.12, 0.3 * look],
        [9.16, 0.3 * look],
        [9.37, 0],
      ],
      t,
    );
  return {
    gaze: { x: gaze(HER.x, CUP.x), y: gaze(HER.y, CUP.y) },
    tilt: head(-3, -6),
    lift: head(1.5, 2.5),
    typing: t < NOTICES || (t >= TYPES[0] && t < TYPES[1]) || t >= TYPES[2],
  };
}

export type Pose = WifePose & { jeff: JeffReacts };

/** Her pose `t` seconds into a swap of the mug that stands on `side`. */
export function poseAt(t: number, side: Side): Pose {
  const step = walk(t);
  const turn = track(BODY_TURN, t);
  const headTurn = track(HEAD_TURN, t);

  // Into her walk; over the cup; her weight back as she lifts; away. The
  // second time she straightens up for him before she goes.
  const lean = track(
    [
      [0.97, INTO],
      [1.61, 2.5],
      [2.05, 2.5],
      [2.6, 0.5, out],
      [3.09, -INTO],
      [CUES.refill - 0.01, -INTO],
      [CUES.refill, INTO, linear],
      [5.38, INTO],
      [6.06, 2.5],
      [6.34, 2.5],
      [6.73, 0],
      [7.97, 0],
      [8.46, -INTO],
    ],
    t,
  );
  // 0 to 1: bent over the desk, with her working shoulder dropped.
  const bow = track(
    [
      [1.36, 0],
      [1.95, 1, out],
      [2.05, 1],
      [2.6, 0, out],
      [5.55, 0],
      [6.3, 1, out],
      [6.34, 1],
      [6.73, 0, soft],
    ],
    t,
  );

  // How far her fist has left her side for the desk. She has the fresh cup
  // down a little ahead of in toward Jeff, which keeps her elbow by her side.
  const leave = track(
    [
      [2.38, 0],
      [3, 1],
      [CUES.refill - 0.01, 1],
      [CUES.refill, 0, linear],
      [6.38, 0],
      [6.85, 1],
    ],
    t,
  );
  const reach = {
    x:
      track(
        [
          [1.36, 0],
          [1.95, 1, out],
          [CUES.refill - 0.01, 1],
          [CUES.refill, 0, linear],
          [5.61, 0],
          [CUES.setDown, 1, out],
        ],
        t,
      ) *
      (1 - leave),
    y:
      track(
        [
          [1.36, 0],
          [1.95, 1, out],
          [CUES.refill - 0.01, 1],
          [CUES.refill, 0, linear],
          [5.55, 0],
          [CUES.setDown, 1, out],
        ],
        t,
      ) *
      (1 - leave),
  };
  // Fist relative to the resting mug's handle. Her hand comes down onto it
  // from above and her own side, and she lifts the cup straight up before
  // bringing it in. Setting the fresh one down, her hand gives as the cup
  // meets the desk, then comes off the handle up and out.
  const atDesk = {
    x: track(
      [
        [1.47, -10],
        [1.9, 0, out],
        [6.4, 0],
        [6.66, -7, out],
      ],
      t,
    ),
    y: track(
      [
        [1.54, -16],
        [1.95, 0, out],
        [2.05, 0],
        [2.6, -13, out],
        [CUES.refill - 0.01, -13],
        [CUES.refill, 0, linear],
        [CUES.setDown, 0],
        [6.33, 3, out],
        [6.37, 0],
        [6.57, -3, out],
      ],
      t,
    ),
  };
  // Fist relative to her shoulder: swinging at her side, then holding the
  // finished cup low; and the second time holding the fresh one at her waist
  // until it is down, then at her side again.
  const empty = {
    x: HANG.x + HAND_SWING * step.swing,
    y: HANG.y - 3 * Math.abs(step.swing),
  };
  const withCup =
    t < CUES.refill
      ? CARRY_OUT
      : {
          // Close in as she comes out of the page, so that her head is
          // in the picture before the cup is.
          x:
            CARRY_IN.x -
            CARRY_TUCK *
              track(
                [
                  [VISITS[1].on + 0.08, 1],
                  [5.73, 0],
                ],
                t,
              ),
          y: CARRY_IN.y + STEADY * step.rise,
        };
  const carrying = track(
    [
      [2.31, 0],
      [2.95, 1],
      [6.26, 1],
      [6.38, 0],
    ],
    t,
  );
  const carried = {
    x: lerp(empty.x, withCup.x, carrying),
    y: lerp(empty.y, withCup.y, carrying),
  };

  // She bends at the hips, which the desk hides, so what shows of it is her
  // shoulders coming down and across.
  const tilt = (lean * Math.PI) / 180;
  const root = {
    x: step.x + HIP * Math.sin(tilt),
    y: STAND.y + HIP * (1 - Math.cos(tilt)) + BOW * bow - step.rise,
    lean,
    width: 1 - (1 - TURNED_WIDTH) * Math.abs(turn),
  };
  const shoulderDrop = SHOULDER_DROP * bow;
  const shoulder = shoulderOf(root, shoulderDrop);
  const fist = {
    x: lerp(shoulder.x + carried.x, MUG.handle.x + atDesk.x, reach.x),
    y: lerp(shoulder.y + carried.y, MUG.handle.y + atDesk.y, reach.y),
  };

  return {
    side,
    root,
    turn,
    headTurn,
    shoulder: shoulderDrop,
    head: {
      x: track(
        [
          [1.09, 2],
          [1.62, 3],
          [2.15, 3],
          [3, -2],
          [CUES.refill - 0.01, -2],
          [CUES.refill, 2, linear],
          [5.46, 2],
          [6.03, 3],
          [6.38, 3],
          [6.79, 6],
          [7.87, 6],
          [8.4, -2],
        ],
        t,
      ),
      // Down to the cup, and up again for him.
      y:
        0.3 * BOW * bow +
        track(
          [
            [1.09, -58],
            [1.67, -55],
            [2.09, -55],
            [2.55, -58],
            [5.46, -58],
            [6.06, -55],
            [6.36, -55],
            [6.79, -59],
            [7.91, -59],
            [8.36, -58],
          ],
          t,
        ),
      tilt: track(
        [
          [1.09, 1.5],
          [1.62, 3],
          [2.15, 3],
          [3, -1.5],
          [CUES.refill - 0.01, -1.5],
          [CUES.refill, 1.5, linear],
          [5.46, 1.5],
          [6.03, 3],
          [6.38, 3],
          // Her head goes over toward him.
          [6.85, 7],
          [7.87, 7],
          [8.4, -1.5],
        ],
        t,
      ),
    },
    // Her eyes are on him as she comes, drop to the cup before her head
    // does, and come back up to him: in passing the first time, and to stay
    // the second. They are the last of her to leave him.
    look: {
      x: track(
        [
          [1.09, 2],
          [1.25, -1, out],
          [2.23, -1],
          [2.35, 3.5, out],
          [2.82, 3.5],
          [2.94, 0, out],
          [CUES.refill - 0.01, 0],
          [CUES.refill, 2, linear],
          [5.48, 2],
          [5.65, -1, out],
          [6.45, -1],
          [6.57, 1, out],
          [8.05, 1],
          [8.17, 0, out],
        ],
        t,
      ),
      y: track(
        [
          [1.09, 0.5],
          [1.25, 3, out],
          [2.23, 3],
          [2.35, 0, out],
          [5.48, 0],
          [5.65, 3, out],
          [6.45, 3],
          [6.57, 0, out],
        ],
        t,
      ),
    },
    lid: lid(t),
    smile: track(
      [
        [2.17, AT_EASE],
        [2.48, 0.6, out],
        [2.66, 0.6],
        [3.1, AT_EASE],
        [6.57, AT_EASE],
        [6.95, 1, out],
        [7.91, 1],
        [8.42, AT_EASE],
      ],
      t,
    ),
    // Her elbow bends away from the desk, and only ever that way.
    arm: solveArm(root, fist, shoulderDrop),
    far: farArm(step),
    hair: hairTrail(t),
    fist,
    // Relaxed at her side, open over the handle, and shut on it: closing and
    // letting go each take five frames.
    grip: track(
      [
        [0.97, 0.5],
        [1.6, 0.1],
        [1.95, 0.1],
        [CUES.pickUp, 1, linear],
        [CUES.setDown, 1],
        [6.38, 0.1, linear],
        [6.48, 0.1],
        [6.95, 0.5],
      ],
      t,
    ),
    holding: t >= CUES.pickUp && t < CUES.setDown,
    fresh: t >= CUES.refill,
    steam: STEAM_TRAIL * step.heading,
    jeff: jeffAt(t),
  };
}

/** Stage x of a point blocked for the left of the desk. */
export const stageX = (x: number, side: Side) =>
  side === "right" ? MIRROR_X - x : x;
