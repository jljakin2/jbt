import {
  SCALE,
  shoulderOf,
  solveArm,
  TURNED_WIDTH,
  type WifePose,
} from "../../actors/wife-rig";
import { MIRROR_X, MUG, type Side } from "../../geometry";

// Her visit as a function of time, at the pace of someone in no hurry in
// her own house. She walks on at the mug's side with a fresh cup, sets it
// down where the old one stands, smiles at him and goes back the way she
// came. Everything is blocked once, for the left of the desk, and mirrored
// for the right. The cup's handle is on the outside, which is the side she
// comes from, so her hand never crosses the cup.
//
// She faces him the whole time, three-quarters on, and her head never
// turns: she walks in, and steps back out, as she stands at the desk.

export const DURATION = 5.75;

/** She walks on, stands at the desk and walks off. */
const VISIT = { on: 0, at: 1.65, leave: 4.2, off: 5.7 } as const;

/** The moment the fresh cup is on the desk, in place of the old one. */
export const CUES = { setDown: 2.45 } as const;

/** When she is out of the picture: before and after. */
export const OFFSTAGE = [
  [0, 0],
  [VISIT.off, DURATION],
] as const;

// Where she stands at the desk: behind the cup, with her outer arm well
// inside the picture and the cup's handle in front of her outer hand.
export const STAND = { x: 100, y: 150 };
// Where her hips are when the page has all of her, hair and all.
const OFF = -140;
/** From the base of her neck down to her hips, which is where she bends. */
const HIP = 152 * SCALE;
/** Steps she takes each way, the last of them landing her at the desk. */
const STEPS = 2.5;
/** How long her walk takes to slow to a stop, and to get going. */
const SLOWING = 0.5;
const GATHERING = 0.4;
/** How far her body rises between one footfall and the next. */
const BOB = 9;
/** How far she leans into her walk on, in degrees. */
const INTO = 5;
/** Degrees her other arm swings either way, and its hang at rest. */
const ARM_SWING = 8;
const FAR_HANG = { upper: -3, fore: -4 };
/** Her resting face: lips closed, with the corners just turned up. */
const AT_EASE = 0.32;

/** How she faces him: her body, her head, and where her eyes are. */
const FACING = { turn: 0.3, head: 0.4, look: { x: 1, y: 0 } };
const HEAD = { x: 6, y: -57, tilt: 4 };

// Her fist relative to the shoulder when the arm is not at the desk: hanging
// straight at her side, which is behind the desk, and bringing the full
// cup, held by its handle at her waist.
const HANG = { x: -8 * SCALE, y: 106 * SCALE };
const CARRY = { x: 30 * SCALE, y: 54 * SCALE };
const CARRY_TUCK = 12 * SCALE;
/** How far her empty hand swings ahead of and behind where it hangs. */
const HAND_SWING = 10 * SCALE;
/** How long she takes to lower the cup onto the desk. */
const LOWERING = 0.7;
/** When her empty hand goes back behind the desk, after it lets go. */
const HAND_AWAY = CUES.setDown + 0.08;
/** How much of each step's rise her arm takes up to keep a full cup level. */
const STEADY = 0.85;
/** How far the steam of the cup trails as she walks on, in degrees. */
const STEAM_TRAIL = 8;
/** When her smile is all there, and how long she holds it for him. */
const SMILES = { from: 3, held: 1 };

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

/** Quick away and long into the stop: a hand coming away, a glance. */
const out = bezier(0.23, 1, 0.32, 1);
/** How fast that one starts, as a multiple of its average speed. */
const OUT_START = 1 / 0.23;
/** Slow at both ends: a head that tilts, a hand going back to her side. */
const inOut = bezier(0.77, 0, 0.175, 1);
/** The same with less of a wait before it moves: the cup going down. */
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
  /** Which way she is going, scaled by how fast: 0 when she stands. */
  heading: number;
};

// Her feet keep time, so her steps shorten as she slows. A whole number of
// steps is a footfall, where she is lowest; half way to the next her leg
// passes under her and she is highest.
function walk(t: number): Walk {
  if (t < VISIT.at) {
    const length = VISIT.at - VISIT.on;
    const { gone, stride } = arriving(t - VISIT.on, length, SLOWING);
    // Counted back from an even footfall, so that she stops on one.
    const step = 2 * Math.ceil(STEPS / 2) - (STEPS * (VISIT.at - t)) / length;
    return {
      x: lerp(OFF, STAND.x, gone),
      rise: BOB * (0.4 + 0.6 * stride) * Math.sin(Math.PI * step) ** 2,
      swing: stride * Math.sin(Math.PI * step),
      heading: stride,
    };
  }
  if (t < VISIT.leave) return { x: STAND.x, rise: 0, swing: 0, heading: 0 };
  const length = VISIT.off - VISIT.leave;
  const { gone, stride } = arriving(VISIT.off - t, length, GATHERING);
  const step = (STEPS * (t - VISIT.leave)) / length;
  return {
    x: lerp(OFF, STAND.x, gone),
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

// She blinks as she steps back to go: two frames to shut, one shut, three
// to open.
const FRAME = 1 / 60;
const BLINK = VISIT.leave + 0.05;

function lid(t: number) {
  return track(
    [
      [BLINK - 2.5 * FRAME, 0],
      [BLINK - 0.5 * FRAME, 1, linear],
      [BLINK + FRAME, 1],
      [BLINK + 4 * FRAME, 0, linear],
    ],
    t,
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
/** He is at his work again as the last of her goes. */
const TYPES = 5.6;

function jeffAt(t: number): JeffReacts {
  const gaze = (her: number, cup: number) =>
    track(
      [
        [NOTICES, 0],
        [NOTICES + 0.14, her, out],
        // His eyes follow the cup down to the desk, and come back up to her.
        [CUES.setDown - 0.4, her],
        [CUES.setDown - 0.28, cup, out],
        [CUES.setDown + 0.15, cup],
        [CUES.setDown + 0.27, her, out],
        // He watches her go, then the cup, then the screen.
        [5.05, her],
        [5.17, cup, out],
        [5.43, cup],
        [5.55, 0, out],
      ],
      t,
    );
  const head = (first: number, look: number) =>
    track(
      [
        // His head comes round after his eyes.
        [NOTICES + 0.02, 0],
        [NOTICES + 0.3, first],
        [CUES.setDown + 0.1, first],
        [CUES.setDown + 0.5, look],
        [5.05, look],
        [5.43, 0.3 * look],
        [5.48, 0.3 * look],
        [5.73, 0],
      ],
      t,
    );
  return {
    gaze: { x: gaze(HER.x, CUP.x), y: gaze(HER.y, CUP.y) },
    tilt: head(-3, -6),
    lift: head(1.5, 2.5),
    typing: t < NOTICES || t >= TYPES,
  };
}

export type Pose = WifePose & { jeff: JeffReacts };

/** Her pose `t` seconds into a visit to the mug that stands on `side`. */
export function poseAt(t: number, side: Side): Pose {
  const step = walk(t);
  const holding = t < CUES.setDown;

  // Into her walk on, and upright from when she stops.
  const lean = track(
    [
      [1, INTO],
      [VISIT.at, 0],
    ],
    t,
  );

  // How far her fist has left her side for the desk, and come back to it.
  const away = track(
    [
      [HAND_AWAY, 0],
      [HAND_AWAY + 0.62, 1],
    ],
    t,
  );
  const lowered =
    track(
      [
        [CUES.setDown - LOWERING, 0],
        [CUES.setDown, 1, soft],
      ],
      t,
    ) *
    (1 - away);
  // Fist relative to the resting mug's handle: once the cup is down her
  // hand comes off the handle up and out.
  const atDesk = {
    x: track(
      [
        [CUES.setDown + 0.1, 0],
        [CUES.setDown + 0.36, -7, out],
      ],
      t,
    ),
    y: track(
      [
        [CUES.setDown + 0.07, 0],
        [CUES.setDown + 0.27, -3, out],
      ],
      t,
    ),
  };
  // Fist relative to her shoulder: holding the cup at her waist until it is
  // down, then swinging at her side.
  const atSide = holding
    ? {
        // Close in as she comes out of the page, so that her head is in
        // the picture before the cup is.
        x:
          CARRY.x -
          CARRY_TUCK *
            track(
              [
                [VISIT.on + 0.08, 1],
                [VISIT.at - 0.23, 0],
              ],
              t,
            ),
        y: CARRY.y + STEADY * step.rise,
      }
    : {
        x: HANG.x + HAND_SWING * step.swing,
        y: HANG.y - 3 * Math.abs(step.swing),
      };

  // She bends at the hips, which the desk hides, so what shows of it is her
  // shoulders coming down and across.
  const tilt = (lean * Math.PI) / 180;
  const root = {
    x: step.x + HIP * Math.sin(tilt),
    y: STAND.y + HIP * (1 - Math.cos(tilt)) - step.rise,
    lean,
    width: 1 - (1 - TURNED_WIDTH) * FACING.turn,
  };
  const shoulder = shoulderOf(root);
  const fist = {
    x: lerp(shoulder.x + atSide.x, MUG.handle.x + atDesk.x, lowered),
    y: lerp(shoulder.y + atSide.y, MUG.handle.y + atDesk.y, lowered),
  };

  return {
    side,
    root,
    turn: FACING.turn,
    headTurn: FACING.head,
    shoulder: 0,
    head: HEAD,
    look: FACING.look,
    lid: lid(t),
    smile: track(
      [
        [SMILES.from - 0.38, AT_EASE],
        [SMILES.from, 1, out],
        [SMILES.from + SMILES.held, 1],
        [SMILES.from + SMILES.held + 0.57, AT_EASE],
      ],
      t,
    ),
    // Her elbow bends away from the desk, and only ever that way.
    arm: solveArm(root, fist),
    far: farArm(step),
    hair: hairTrail(t),
    fist,
    // Shut on the handle, and relaxed at her side: letting go takes five
    // frames.
    grip: track(
      [
        [CUES.setDown, 1],
        [HAND_AWAY, 0.45, linear],
        [HAND_AWAY + 0.57, 0.5],
      ],
      t,
    ),
    holding,
    behind: t >= HAND_AWAY,
    steam: STEAM_TRAIL * step.heading,
    jeff: jeffAt(t),
  };
}

/** Stage x of a point blocked for the left of the desk. */
export const stageX = (x: number, side: Side) =>
  side === "right" ? MIRROR_X - x : x;
