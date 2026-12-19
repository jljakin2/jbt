import {
  shoulderOf,
  solveArm,
  TURNED_FROM,
  TURNED_WIDTH,
  type WifePose,
} from "../../actors/wife-rig";
import { MIRROR_X, MUG, type Side } from "../../geometry";

// The coffee swap as a function of time. She walks on at the mug's side,
// lifts the finished cup and carries it off the way she came; after a beat
// with the desk bare she comes back the same way and sets a fresh one down
// where the old one stood. Everything is blocked once, for the left of the
// desk, and mirrored for the right. The cup's handle is on the outside, which
// is the side she comes from, so her hand reaches it without ever crossing
// the cup.
//
// It is blocked pose to pose. Walking, she is seen three-quarters on: each
// footfall is a contact, low, and each passing between them is high. At the
// desk she turns square to it and the work comes from her body: she bends
// over the cup from the hips, her shoulder drops, her hand comes down onto
// the handle from above, and her weight goes back as she lifts. Each part of
// her is keyed a little after the one that moves it, so her hips arrive
// first, her chest carries on and comes back, and her head and hair settle
// last.

/** When the second half starts: she comes back in with the fresh cup. */
export const RETURN_AT = 3.3;
export const DURATION = RETURN_AT + 3.75;

/** Moments the mug changes hands. */
export const CUES = {
  pickUp: 1.42,
  setDown: RETURN_AT + 1.85,
} as const;

/** When she is out of the picture: between the halves, and at the end. */
export const OFFSTAGE = [0, 2.85, RETURN_AT, RETURN_AT + 3.6] as const;

/** The furthest she is drawn from the base of her neck, cup and all. */
export const HALF_WIDTH = 70;

// Where she stands at the desk: behind the cup, with all of her inside the
// ends of the desk and the cup's handle in front of her outer hand.
const STAND = { x: 72, y: 133 };
/** From the base of her neck down to her hips, which is where she bends. */
const HIP = 152;
/** Both far enough that all of her is past the soft edge, beyond the wall. */
const WALK_ON = 196;
const WALK_OFF = 194;
/**
 * Steps she takes to cross the wing, each way: she comes into view part of
 * the way through one, and her last step lands her at the desk.
 */
const STEPS = 2.5;
/** Her hips come a little past her spot and settle back onto it. */
const OVERSHOOT = 2.5;
const SETTLE = 0.3;
/** How far her body rises between one footfall and the next. */
const BOB = 6;
/** How far she leans into her walk, and nods into each footfall, in degrees. */
const INTO = 3;
const PITCH = 0.8;
/** Degrees her free arm swings either way, and its hang at rest. */
const ARM_SWING = 13;
const FAR_HANG = { upper: -3, fore: -4 };
/** At the desk that arm hangs with the elbow bent, the hand by her hip. */
const CLEAR = { upper: 12, fore: -50 };
/** Her head follows the lean of her body this many seconds late. */
const HEAD_LAG = 0.09;
/** Her resting face: lips closed, with the corners just turned up. */
const AT_EASE = 0.32;

// Her fist relative to the shoulder when the arm is not working at the desk:
// hanging all but straight at her side; bringing a full cup, held by its
// handle at her waist with her forearm level; and taking an empty one away
// at arm's length, low at her side.
const HANG = { x: -8, y: 104 };
const CARRY_IN = { x: 44, y: 54 };
const CARRY_OUT = { x: -2, y: 105 };
/** How much closer in she holds the fresh cup as she comes into sight. */
const HELD_IN = 17;
/** How far her empty hand swings ahead of and behind where it hangs. */
const HAND_SWING = 15;
/** How much of each step's rise her arm takes up to keep a full cup level. */
const STEADY = 0.85;
/** How far she bends over the cup, and how far that drops her shoulder. */
const BOW = 9;
const SHOULDER_DROP = 5;
/** Over the cup she is inclined toward it by this much, in degrees. */
const OVER = 2.5;
/** Square to the desk she is still turned a little toward the cup. */
const AT_DESK = 0.15;

type Ease = (u: number) => number;
const inOut: Ease = (u) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
const out: Ease = (u) => 1 - (1 - u) ** 3;
// A walk that is already under way and eases to a stop, and its reverse.
const slowing: Ease = (u) => 1 - (1 - u) ** 1.5;
const gathering: Ease = (u) => u ** 1.5;
// Leaves a hold gently and spends most of its time slowing into the next.
const settle: Ease = (u) => inOut(u ** 0.7);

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

/** Where she is, and where in her stride, at one moment of a half. */
type Walk = {
  x: number;
  /** How far the step she is on has lifted her. */
  rise: number;
  /** -1 to 1: her working arm swung behind her, or ahead. */
  swing: number;
  /** How far each footfall tips her forward, in degrees. */
  pitch: number;
  /** Which way she is heading, scaled by how fast: 0 when she stands. */
  heading: number;
};

// She walks on with her pace falling away to a stop, stands, and walks off
// gathering pace. Her feet keep time throughout, so the steps shorten as she
// slows. A whole number of steps is a footfall, where she is lowest; half way
// to the next her leg passes under her and she is highest.
function walk(s: number, arrive: number, leave: number, gone: number): Walk {
  if (s < arrive) {
    const u = Math.max(s, 0) / arrive;
    const step = Math.ceil(STEPS) - STEPS * (1 - u);
    const stride = Math.min(1, 2.4 * (1 - u));
    return {
      x: STAND.x - WALK_ON + (WALK_ON + OVERSHOOT) * slowing(u),
      rise: BOB * (0.5 + 0.5 * stride) * Math.sin(Math.PI * step) ** 2,
      swing: stride * Math.sin(Math.PI * step),
      pitch: PITCH * stride * Math.cos(2 * Math.PI * step),
      heading: stride,
    };
  }
  if (s < leave) {
    const back = inOut(Math.min((s - arrive) / SETTLE, 1));
    return {
      x: STAND.x + OVERSHOOT * (1 - back),
      rise: 0,
      swing: 0,
      pitch: 0,
      heading: 0,
    };
  }
  const u = Math.min((s - leave) / (gone - leave), 1);
  const step = STEPS * u;
  const stride = Math.min(1, 3 * u);
  return {
    x: STAND.x - WALK_OFF * gathering(u),
    rise: BOB * (0.5 + 0.5 * stride) * Math.sin(Math.PI * step) ** 2,
    swing: stride * Math.sin(Math.PI * step),
    pitch: -PITCH * stride * Math.cos(2 * Math.PI * step),
    heading: -stride,
  };
}

// Her hair trails the way she has come, and swings on past her when she
// stops.
const HAIR_LAG = 0.14;
function hairTrail(x: (s: number) => number, s: number) {
  const late = x(s - HAIR_LAG);
  return clamp(0.26 * (late - x(s)) + 0.12 * (late - x(s - 2 * HAIR_LAG)), 6);
}

// Her arms swing against each other as she walks. The other arm is posed by
// its angles, outward positive, and its elbow gives as it comes forward.
function farArm({ swing, heading }: Walk) {
  const way = Math.sign(heading);
  // Going, it is the last of her to leave, so it hardly swings back at all.
  const back = heading < 0 ? 0.3 : 1;
  const forward = -swing;
  return {
    upper:
      FAR_HANG.upper +
      way * ARM_SWING * (forward > 0 ? forward : back * forward),
    fore:
      FAR_HANG.fore + way * (5 + 12 * Math.max(0, forward)) * Math.abs(heading),
  };
}

/** What the two halves block; the arm is solved from it afterwards. */
type Blocking = Omit<
  WifePose,
  "side" | "arm" | "fist" | "root" | "shoulder"
> & {
  /** Where her hips are along the desk, and her walk there. */
  step: Walk;
  /** Degrees she leans from the hips: toward the middle is positive. */
  lean: number;
  /** 0 to 1: bent over the desk, and her working shoulder dropped. */
  bow: number;
  drop: number;
  /** Fist relative to the shoulder, for when the arm travels with her. */
  carried: { x: number; y: number };
  /** Fist relative to the resting mug's handle, for work at the desk. */
  /** 0 to 1: how far her other arm has bent to rest by her hip. */
  rest: number;
  atDesk: { x: number; y: number };
  /** How far the fist has left the body for the desk, per axis. */
  reach: { x: number; y: number };
  jeffGlance: number;
  jeffPauses: boolean;
};

function pickUp(s: number): Blocking {
  const walkAt = (when: number) => walk(when, 1.0, 1.78, 2.85);
  const step = walkAt(s);
  // Contact, last step, square to the desk; then away as her first step goes.
  const turn = track(
    [
      [0.78, 1],
      [1.04, AT_DESK],
      [1.64, AT_DESK],
      [1.92, -1],
    ],
    s,
  );
  // Into her walk; her chest carries on as her hips stop and comes back over
  // the cup; her weight goes back as she lifts; into her walk out.
  const lean = (at: number) =>
    track(
      [
        [0.84, INTO],
        [1.03, INTO + 2, out],
        [1.26, OVER],
        [1.44, OVER],
        [1.74, -1],
        [2.02, -INTO - 0.5],
      ],
      at,
    );

  const toCarry = track(
    [
      [1.56, 0],
      [2.12, 1],
    ],
    s,
  );
  const leaveDesk = track(
    [
      [1.62, 0],
      [2.04, 1],
    ],
    s,
  );
  const reach = track(
    [
      [1.0, 0],
      [1.3, 1, settle],
    ],
    s,
  );

  return {
    step,
    turn,
    lean: lean(s) + step.pitch,
    bow: track(
      [
        [1.0, 0],
        [1.32, 1, settle],
        [1.44, 1],
        [1.78, 0.15],
        [1.98, 0],
      ],
      s,
    ),
    drop: track(
      [
        [1.06, 0],
        [1.3, 1],
        [1.44, 1],
        [1.72, 0],
      ],
      s,
    ),
    head: {
      x: track(
        [
          [0.84, 2],
          [1.12, 3],
          [1.5, 3],
          [1.8, 0],
          [2.0, -2],
        ],
        s,
      ),
      y: track(
        [
          [0.84, -58],
          [1.18, -55],
          [1.5, -55],
          [1.84, -58],
        ],
        s,
      ),
      tilt:
        track(
          [
            [0.84, 1.5],
            [1.2, 3],
            [1.5, 3],
            [1.86, -1.5],
          ],
          s,
        ) +
        lean(s - HEAD_LAG) -
        lean(s),
    },
    // Her eyes are on the cup from before she stops until it is in her
    // hand, and lift as she turns to go.
    look: {
      x: track(
        [
          [0.7, 0],
          [0.96, -2.5],
          [1.56, -2.5],
          [1.72, 0],
        ],
        s,
      ),
      y: track(
        [
          [0.6, 0.5],
          [0.9, 3],
          [1.56, 3],
          [1.72, 0.5],
        ],
        s,
      ),
    },
    lid: track(
      [
        [1.58, 0],
        [1.65, 1],
        [1.74, 0],
      ],
      s,
    ),
    smile: AT_EASE,
    carried: {
      x: lerp(HANG.x + HAND_SWING * step.swing, CARRY_OUT.x, toCarry),
      y: lerp(HANG.y - 3 * Math.abs(step.swing), CARRY_OUT.y, toCarry),
    },
    // Her hand comes round over the handle from her own side of the cup and
    // down onto it, elbow first. She lifts the cup straight up before
    // bringing it in.
    atDesk: {
      x: track(
        [
          [1.16, -12],
          [1.36, 0],
        ],
        s,
      ),
      y: track(
        [
          [1.2, -17],
          [1.37, 0],
          [1.44, 0],
          [1.76, -17],
        ],
        s,
      ),
    },
    reach: { x: reach * (1 - leaveDesk), y: reach * (1 - leaveDesk) },
    grip: track(
      [
        [0.9, 0.55],
        [1.12, 0.1],
        [1.31, 0.1],
        [1.41, 1],
      ],
      s,
    ),
    holding: s >= CUES.pickUp,
    far: farArm(step),
    rest: track(
      [
        [0.86, 0],
        [1.16, 1],
        [1.34, 1],
        [1.62, 0],
      ],
      s,
    ),
    hair: hairTrail((when) => walkAt(when).x, s),
    jeffGlance: 0,
    jeffPauses: false,
  };
}

function setDown(s: number): Blocking {
  const walkAt = (when: number) => walk(when, 1.0, 2.55, 3.6);
  const step = walkAt(s);
  // Square to the desk for the cup, a little toward Jeff for the glance,
  // then away.
  const turn = track(
    [
      [0.8, 1],
      [1.06, AT_DESK],
      [2.0, AT_DESK],
      [2.2, 0.34],
      [2.42, 0.34],
      [2.7, -1],
    ],
    s,
  );
  const lean = (at: number) =>
    track(
      [
        [0.84, INTO],
        [1.03, INTO + 2, out],
        [1.3, OVER],
        [1.92, OVER],
        [2.18, 0],
        [2.5, 0],
        [2.86, -INTO - 0.5],
      ],
      at,
    );

  // The cup goes down, she lets go, and her arm drops back to her side,
  // clear of the handle. Where it will hang is settled while she still has
  // hold of the cup, so the hand leaves the handle outward.
  const toHang = track(
    [
      [1.54, 0],
      [1.84, 1],
    ],
    s,
  );
  const leaveDesk = track(
    [
      [2.0, 0],
      [2.32, 1],
    ],
    s,
  );

  return {
    step,
    turn,
    lean: lean(s) + step.pitch,
    bow: track(
      [
        [1.04, 0],
        [1.56, 1, settle],
        [1.92, 1],
        [2.2, 0.12],
        [2.5, 0.12],
        [2.8, 0],
      ],
      s,
    ),
    drop: track(
      [
        [1.1, 0],
        [1.56, 1],
        [1.92, 1],
        [2.16, 0],
      ],
      s,
    ),
    head: {
      x: track(
        [
          [0.84, 2],
          [1.16, 3],
          [1.96, 3],
          [2.22, 5],
          [2.46, 5],
          [2.72, -2],
        ],
        s,
      ),
      y: track(
        [
          [0.8, -58],
          [1.26, -55],
          [1.96, -55],
          [2.22, -58],
        ],
        s,
      ),
      tilt:
        track(
          [
            [0.8, 1.5],
            [1.2, 3],
            [1.96, 3],
            [2.22, 5],
            [2.5, 5],
            [2.78, -1.5],
          ],
          s,
        ) +
        lean(s - HEAD_LAG) -
        lean(s),
    },
    // Down at the cup, across to Jeff, then to the way out before she goes.
    look: {
      x: track(
        [
          [0.7, 0],
          [0.96, -2.5],
          [2.02, -2.5],
          [2.13, 3],
          [2.44, 3],
          [2.56, 0],
        ],
        s,
      ),
      y: track(
        [
          [0.6, 0.5],
          [0.9, 3],
          [2.02, 3],
          [2.13, 0.5],
        ],
        s,
      ),
    },
    lid: track(
      [
        [2.02, 0],
        [2.07, 1],
        [2.14, 0],
        [2.43, 0],
        [2.48, 1],
        [2.55, 0],
      ],
      s,
    ),
    smile: track(
      [
        [2.1, AT_EASE],
        [2.26, 1],
        [2.45, 1],
        [2.79, AT_EASE],
      ],
      s,
    ),
    carried: {
      x: lerp(
        // Held in against her until she is through the soft edge, so the
        // cup is never in the picture before she is.
        track(
          [
            [0.4, CARRY_IN.x - HELD_IN],
            [0.82, CARRY_IN.x],
          ],
          s,
        ),
        HANG.x + HAND_SWING * step.swing,
        toHang,
      ),
      y: lerp(
        CARRY_IN.y + STEADY * step.rise,
        HANG.y - 3 * Math.abs(step.swing),
        toHang,
      ),
    },
    atDesk: {
      // It lands a little short, and she slides it over to him. Letting go,
      // her hand comes off the handle up and out.
      x: track(
        [
          [1.64, -4],
          [1.82, 0],
          [1.9, 0],
          [2.06, -7],
        ],
        s,
      ),
      y: track(
        [
          [1.9, 0],
          [2.06, -5],
        ],
        s,
      ),
    },
    reach: {
      // Down a little ahead of in toward Jeff, which keeps her elbow nearer
      // her side.
      x:
        track(
          [
            [1.02, 0],
            [1.56, 1],
          ],
          s,
        ) *
        (1 - leaveDesk),
      y:
        track(
          [
            [0.96, 0],
            [1.56, 1, settle],
          ],
          s,
        ) *
        (1 - leaveDesk),
    },
    grip: track(
      [
        [1.86, 1],
        [2.02, 0.1],
        [2.2, 0.1],
        [2.45, 0.5],
        [2.9, 0.55],
      ],
      s,
    ),
    holding: s < CUES.setDown - RETURN_AT,
    far: farArm(step),
    rest: track(
      [
        [0.9, 0],
        [1.3, 1],
        [2.3, 1],
        [2.66, 0],
      ],
      s,
    ),
    hair: hairTrail((when) => walkAt(when).x, s),
    // He looks up at the cup as it arrives, and once more as she goes.
    jeffGlance: track(
      [
        [2.05, 0],
        [2.17, 1],
        [2.43, 1],
        [2.62, 0],
        [3.15, 0],
        [3.32, 0.8],
        [3.5, 0.8],
        [3.7, 0],
      ],
      s,
    ),
    jeffPauses: s >= 2.01 && s < 2.62,
  };
}

export type Pose = WifePose & {
  /** 0 to 1: how far Jeff's eyes have gone to the fresh cup. */
  jeffGlance: number;
  jeffPauses: boolean;
  /**
   * 0 to 1: how far she is held clear of the room's fade. Standing at the
   * desk she is all there, though her elbow is out where the wall is not.
   */
  solid: number;
};

/** How far in she is when that starts, and when she is wholly clear. */
const SOLID = [40, 65];

/** Her pose `t` seconds into a swap of the mug that stands on `side`. */
export function poseAt(t: number, side: Side): Pose {
  const blocking = t >= RETURN_AT ? setDown(t - RETURN_AT) : pickUp(t);
  const { step, lean, bow, drop, carried, atDesk, reach, rest, ...blocked } =
    blocking;
  const { turn } = blocked;
  // She bends at the hips, which the desk hides, so what shows of it is her
  // shoulders coming down and across.
  const tilt = (lean * Math.PI) / 180;
  const root = {
    x: step.x + HIP * Math.sin(tilt),
    y: STAND.y + HIP * (1 - Math.cos(tilt)) + BOW * bow - step.rise,
    lean,
    // Her shoulders turn with her, and a little more with each stride.
    width:
      (1 - (1 - TURNED_WIDTH) * Math.abs(turn)) *
      (1 - 0.04 * Math.abs(turn) * step.swing),
  };
  const shoulderDrop = SHOULDER_DROP * drop;
  const shoulder = shoulderOf(root, shoulderDrop);
  const fist = {
    x: lerp(shoulder.x + carried.x, MUG.handle.x + atDesk.x, reach.x),
    y: lerp(shoulder.y + carried.y, MUG.handle.y + atDesk.y, reach.y),
  };
  return {
    ...blocked,
    head: { ...blocked.head, y: blocked.head.y + 0.3 * BOW * bow },
    // While she is at the desk her other arm rests bent, the hand by her hip.
    far: {
      upper: blocked.far.upper + CLEAR.upper * rest,
      fore: blocked.far.fore + CLEAR.fore * rest,
    },
    root,
    side,
    solid: inOut(
      Math.max(0, Math.min(1, (step.x - SOLID[0]) / (SOLID[1] - SOLID[0]))),
    ),
    fist,
    shoulder: shoulderDrop,
    // Going empty-handed, her elbow points back the way she came, like the
    // rest of her. With a cup in her hand it stays as it was.
    arm: solveArm(
      root,
      fist,
      shoulderDrop,
      turn <= -TURNED_FROM && !blocked.holding ? -1 : 1,
    ),
  };
}

/** Stage x of a point blocked for the left of the desk. */
export const stageX = (x: number, side: Side) =>
  side === "right" ? MIRROR_X - x : x;
