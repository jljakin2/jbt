import {
  rotate,
  SCALE,
  shoulderOf,
  solveArm,
  TURNED_WIDTH,
  type WifePose,
} from "../../actors/wife-rig";
import { MIRROR_X, MUG, type Side } from "../../geometry";

// Her visit as a function of time. She leans in from the mug's side, as
// round a doorway, with a fresh cup; sets it down where the old one stands;
// smiles at him; and leans back out. Everything is blocked once, for the
// left of the desk, and mirrored for the right. The cup's handle is on the
// outside, which is the side she comes from, so her hand never crosses the
// cup.
//
// She faces him the whole time, three-quarters on, and her head never
// turns. She does not walk: all of her swings in and out about one point
// far below the picture, so she stays upright and her head comes just first.

export const DURATION = 4.6;

/** How long she takes to lean in, when she starts back, and how long out. */
const LEAN = { in: 0.9, leaves: 3.3, out: 0.8 } as const;

/** The moment the fresh cup is on the desk, in place of the old one. */
export const CUES = { setDown: 1.6 } as const;

/** When she is out of the picture: before and after. */
export const OFFSTAGE = [
  [0, 0],
  [LEAN.leaves + LEAN.out, DURATION],
] as const;

// Where the base of her neck is at the desk: behind the cup, far enough
// from him that her other arm shows beside his shoulder, with the cup's
// handle in front of her outer hand. She stands there leaning a little
// toward him, with her shoulders back.
export const STAND = { x: 72, y: 150 };
const TILT = 2;
/**
 * What she swings about, and where her neck is when the page has all of
 * her. It is a long way below her, so she comes and goes almost straight
 * sideways, standing up, with only a few degrees of lean: nearer, and she
 * tips over as she leaves.
 */
const PIVOT = { x: 60, y: 2800 };
const OFF = -150;
const SPOKE = { x: STAND.x - PIVOT.x, y: STAND.y - PIVOT.y };
/** How far round she swings from the desk to out of sight, in degrees. */
const SWING =
  ((Math.asin((OFF - PIVOT.x) / Math.hypot(SPOKE.x, SPOKE.y)) -
    Math.atan2(SPOKE.x, -SPOKE.y)) *
    180) /
  Math.PI;
/** Her other arm hangs at her side. */
const FAR_HANG = { upper: -3, fore: -4 };
/** Her resting face: lips closed, with the corners just turned up. */
const AT_EASE = 0.32;

/** How she faces him: her body, her head, and where her eyes are. */
const FACING = { turn: 0.3, head: 0.4, look: { x: 1, y: 0 } };
const HEAD = { x: 6, y: -57, tilt: 2 };

// Her fist relative to the shoulder when the arm is not at the desk: hanging
// straight at her side, which is behind the desk, and bringing the full
// cup, held by its handle at her waist.
const HANG = { x: -8 * SCALE, y: 106 * SCALE };
const CARRY = { x: 30 * SCALE, y: 54 * SCALE };
const CARRY_TUCK = 12 * SCALE;
/** How long she takes to lower the cup onto the desk. */
export const LOWERING = 0.7;
/** When her empty hand goes back behind the desk, after it lets go. */
const HAND_AWAY = CUES.setDown + 0.08;
/** When her smile is all there, and how long she holds it for him. */
const SMILES = { from: 2.15, held: 1 };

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
/** Quick away, and slowing all the way in: leaning into the room. */
const arrive = bezier(0.3, 0.55, 0.4, 1);
/** Slow away and quick at the end: leaning back out of sight. */
const into = bezier(0.5, 0, 0.8, 0.6);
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

// How far in she is, 0 to 1. She comes most of the way quickly and settles
// over the last of it, and goes slowly at first.
function leaned(t: number) {
  return t < LEAN.leaves
    ? track(
        [
          [0, 0],
          [LEAN.in - 0.2, 0.96, arrive],
          [LEAN.in, 1],
        ],
        t,
      )
    : track(
        [
          [LEAN.leaves, 1],
          [LEAN.leaves + LEAN.out, 0, into],
        ],
        t,
      );
}

/** How far she leans, in degrees, and where that puts the base of her neck. */
function swung(t: number) {
  const round = SWING * (1 - leaned(t));
  const spoke = rotate(SPOKE, round);
  return { lean: TILT + round, x: PIVOT.x + spoke.x, y: PIVOT.y + spoke.y };
}

// Her hair trails the way she has come, and swings on past her when she
// stops.
const HAIR_LAG = 0.1;
function hairTrail(t: number) {
  const now = swung(t).x;
  const late = swung(t - HAIR_LAG).x;
  return clamp(
    0.2 * (late - now) + 0.1 * (late - swung(t - 2 * HAIR_LAG).x),
    7,
  );
}

// She blinks as she starts back: two frames to shut, one shut, three to
// open.
const FRAME = 1 / 60;
const BLINK = LEAN.leaves + 0.05;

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
const TYPES = 4.3;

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
        [3.75, her],
        [3.87, cup, out],
        [4.13, cup],
        [4.25, 0, out],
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
        [3.75, look],
        [4.13, 0.3 * look],
        [4.18, 0.3 * look],
        [4.43, 0],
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
  const { lean, ...at } = swung(t);
  const holding = t < CUES.setDown;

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
  // down, then hanging at her side.
  const atSide = holding
    ? {
        // Close in as she comes out of the page, so that her head is in
        // the picture before the cup is.
        x:
          CARRY.x -
          CARRY_TUCK *
            track(
              [
                [0.08, 1],
                [LEAN.in - 0.15, 0],
              ],
              t,
            ),
        y: CARRY.y,
      }
    : HANG;

  const root = {
    ...at,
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
    // Her other arm hangs straight down however far she leans.
    far: { upper: FAR_HANG.upper + lean, fore: FAR_HANG.fore },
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
    steam: 0,
    jeff: jeffAt(t),
  };
}

/** Stage x of a point blocked for the left of the desk. */
export const stageX = (x: number, side: Side) =>
  side === "right" ? MIRROR_X - x : x;
