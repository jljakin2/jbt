import { shoulderOf, solveArm, type WifePose } from "../../actors/wife-rig";
import { MIRROR_X, MUG, type Side } from "../../geometry";

// The coffee swap as a function of time. She walks on at the mug's side,
// lifts the cup and carries it off; after a beat with the desk bare she
// comes back on the other side and sets a fresh one down. Everything is
// blocked once, for the right of the desk, and mirrored for the left.

/** When the second half starts: she re-enters on the other side. */
const RETURN_AT = 5.3;
export const DURATION = RETURN_AT + 6.5;

/** Moments the mug changes hands, and when its steam goes and comes back. */
export const CUES = {
  steamOff: 0.95,
  pickUp: 1.94,
  setDown: RETURN_AT + 2.62,
  steamOn: RETURN_AT + 3.2,
} as const;

/** When she is out of the picture: between the halves, and at the end. */
export const OFFSTAGE = [0, 4, RETURN_AT, RETURN_AT + 5.45] as const;

// Where she stands at the desk: the same distance from Jeff's forearm on
// either side, which on the left is further from the mug. Both spots keep
// her whole face inside the soft edge.
const STAND_X: Record<Side, number> = { right: 418, left: 431 };
/** Base of her neck when she stands straight; bending to the desk adds. */
const STAND_Y = 133;
const WALK_ON = 156;
const WALK_OFF = 160;
const STEPS = 2;
/** She steps a little past her spot and settles back onto it. */
const OVERSHOOT = 2.5;
/** Her head follows the lean of her body this many seconds late. */
const HEAD_LAG = 0.08;

// Her fist relative to the shoulder when it holds the cup by its handle in
// front of her chest.
const CARRY = { x: 38, y: 26 };
/** How far her fist hangs from her shoulder: the arm all but straight. */
const HANG = 103;
// Walking, her arm swings this far toward Jeff: ahead of her on the way in,
// behind her on the way out. Her empty hand passes the cup in front of it,
// level with the handle, and is on Jeff's side of it whenever she is still.
const SWING = -20;
/** Her hanging fist relative to the shoulder, `swung` of the way forward. */
function hang(standX: number, swung: number) {
  // At rest the fist is just on Jeff's side of the handle. On the left she
  // stands further out, so it rests that much further across.
  const x = STAND_X.right - standX - 4 + SWING * swung;
  return { x, y: Math.sqrt(HANG * HANG - x * x) };
}

type Ease = (u: number) => number;
const inOut: Ease = (u) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
const out: Ease = (u) => 1 - (1 - u) ** 3;
const outQuad: Ease = (u) => 1 - (1 - u) ** 2;
const inQuad: Ease = (u) => u * u;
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
// The body rises once per step and comes to rest level at either end.
const bob = (travelled: number, distance: number) =>
  4.2 *
  Math.sin((Math.PI * STEPS * Math.min(travelled, distance)) / distance) ** 2;
/** What the two halves block; the arm is solved from it afterwards. */
type Blocking = Omit<WifePose, "side" | "arm" | "fist"> & {
  /** Fist relative to the shoulder, for when the arm travels with her. */
  carried: { x: number; y: number };
  /** Fist relative to the resting mug's handle, for work at the desk. */
  atDesk: { x: number; y: number };
  /** How far the fist has left the body for the desk, per axis. */
  reach: { x: number; y: number };
  jeffGlance: number;
  jeffPauses: boolean;
};

function pickUp(s: number, standX: number): Blocking {
  const x = track(
    [
      [0, standX + WALK_ON],
      [1.45, standX - OVERSHOOT, outQuad],
      [1.85, standX],
      [2.5, standX],
      [4, standX + WALK_OFF, inQuad],
    ],
    s,
  );
  const leaving = s > 2.5;
  const walkedOn = leaving ? WALK_ON : standX + WALK_ON - x;
  const walkedOff = leaving ? x - standX : 0;
  const rise = bob(walkedOn, WALK_ON) + bob(walkedOff, WALK_OFF);
  const lean = (at: number) =>
    track(
      [
        [1.1, -6],
        [1.6, -4, out],
        [1.9, -6],
        [2.05, -6],
        [2.6, 0],
        [3.2, 5],
        [4, 6],
      ],
      at,
    );

  const toCarry = track(
    [
      [2.1, 0],
      [2.98, 1],
    ],
    s,
  );
  const swung = track(
    [
      [0.6, 1],
      [1.3, 0.15],
    ],
    s,
  );
  const leaveDesk = track(
    [
      [2.3, 0],
      [3.08, 1],
    ],
    s,
  );
  const hanging = hang(standX, swung);

  return {
    root: {
      x,
      y:
        track(
          [
            [0.95, STAND_Y],
            [1.6, STAND_Y + 3],
            [2.05, STAND_Y + 3],
            [2.65, STAND_Y],
          ],
          s,
        ) - rise,
      lean: lean(s),
    },
    head: {
      x: track(
        [
          [0.75, 0],
          [1.45, -8],
          [2.1, -8],
          [2.6, 0],
        ],
        s,
      ),
      y: track(
        [
          [0.75, -58],
          [1.45, -50],
          [2.1, -50],
          [2.6, -58],
        ],
        s,
      ),
      tilt:
        track(
          [
            [0.65, -2],
            [1.4, -9],
            [2.1, -9],
            [2.6, 2],
            [4, 3],
          ],
          s,
        ) +
        lean(s - HEAD_LAG) -
        lean(s),
    },
    // Her eyes find the cup as she walks up, and the way out before she
    // turns to go.
    look: {
      x: track(
        [
          [0.5, -3],
          [0.9, -5],
          [2.2, -5],
          [2.38, 4],
        ],
        s,
      ),
      y: track(
        [
          [0.5, 1],
          [0.9, 5],
          [2.2, 5],
          [2.38, 0.5],
        ],
        s,
      ),
    },
    lid: track(
      [
        [2.18, 0],
        [2.28, 1],
        [2.42, 0],
      ],
      s,
    ),
    smile: 0,
    carried: {
      x: lerp(hanging.x, CARRY.x, toCarry),
      y: lerp(hanging.y, CARRY.y, toCarry) + 0.6 * rise,
    },
    // Her hand comes to the handle from Jeff's side of the cup, level with
    // it. She lifts the cup straight up before bringing it in.
    atDesk: {
      x: 0,
      y: track(
        [
          [1.96, 0],
          [2.42, -15],
        ],
        s,
      ),
    },
    reach: {
      x:
        track(
          [
            [1.3, 0],
            [1.72, 1, settle],
          ],
          s,
        ) *
        (1 - leaveDesk),
      y:
        track(
          [
            [1.3, 0],
            [1.72, 1, settle],
          ],
          s,
        ) *
        (1 - leaveDesk),
    },
    grip: track(
      [
        [0.9, 0.6],
        [1.35, 0.1],
        [1.66, 0.1],
        [1.94, 1],
      ],
      s,
    ),
    holding: s >= CUES.pickUp,
    jeffGlance: 0,
    jeffPauses: false,
  };
}

function setDown(s: number, standX: number): Blocking {
  const x = track(
    [
      [0, standX + WALK_ON],
      [1.4, standX - OVERSHOOT, outQuad],
      [1.8, standX],
      [3.95, standX],
      [5.45, standX + WALK_OFF, inQuad],
    ],
    s,
  );
  const leaving = s > 3.95;
  const walkedOn = leaving ? WALK_ON : standX + WALK_ON - x;
  const walkedOff = leaving ? x - standX : 0;
  const rise = bob(walkedOn, WALK_ON) + bob(walkedOff, WALK_OFF);
  const lean = (at: number) =>
    track(
      [
        [1.05, -6],
        [1.55, -4, out],
        [1.6, -4],
        [2.05, -6],
        [2.75, -6],
        [3.3, -3],
        [3.9, -3],
        [4.55, 3],
        [5.45, 4],
      ],
      at,
    );

  // The cup goes down, she lets go, and her arm drops back to her side,
  // clear of the handle. It trails behind her as she walks off.
  const toHang = track(
    [
      [2.7, 0],
      [3.3, 1],
    ],
    s,
  );
  const leaveDesk = track(
    [
      [2.8, 0],
      [3.4, 1],
    ],
    s,
  );
  const swung = track(
    [
      [3.95, 0],
      [4.6, 0.4],
    ],
    s,
  );
  const hanging = hang(standX, swung);
  const away = {
    x: lerp(CARRY.x, hanging.x, toHang),
    y: lerp(CARRY.y, hanging.y, toHang),
  };

  return {
    root: {
      x,
      y:
        track(
          [
            [1.15, STAND_Y],
            [1.9, STAND_Y + 3],
            [2.75, STAND_Y + 3],
            [3.3, STAND_Y + 1],
            [3.9, STAND_Y + 1],
            [4.5, STAND_Y],
          ],
          s,
        ) - rise,
      lean: lean(s),
    },
    head: {
      x: track(
        [
          [1, 0],
          [1.7, -8],
          [2.75, -8],
          [3.25, -7],
          [3.9, -7],
          [4.5, 0],
        ],
        s,
      ),
      y: track(
        [
          [1, -58],
          [1.7, -50],
          [2.75, -50],
          [3.25, -55],
          [3.9, -55],
          [4.5, -58],
        ],
        s,
      ),
      tilt:
        track(
          [
            [0.9, -2],
            [1.6, -9],
            [2.75, -9],
            [3.2, -5],
            [3.9, -5],
            [4.35, 2],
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
          [0.8, -3],
          [1.2, -5],
          [2.85, -5],
          [3.05, -6.5],
          [3.72, -6.5],
          [3.9, 4],
        ],
        s,
      ),
      y: track(
        [
          [0.8, 1],
          [1.2, 5],
          [2.85, 5],
          [3.05, 0.5],
        ],
        s,
      ),
    },
    lid: track(
      [
        [2.84, 0],
        [2.93, 1],
        [3.06, 0],
        [3.7, 0],
        [3.8, 1],
        [3.94, 0],
      ],
      s,
    ),
    smile: track(
      [
        [3, 0],
        [3.35, 1],
        [3.75, 1],
        [4.3, 0],
      ],
      s,
    ),
    carried: {
      x: away.x,
      y: away.y + 0.6 * rise,
    },
    atDesk: {
      // It lands a little short, and she slides it over to him.
      x: track(
        [
          [2.3, 4],
          [2.58, 0],
        ],
        s,
      ),
      y: 0,
    },
    reach: {
      // Down a little ahead of in toward Jeff, which keeps her elbow nearer
      // her side.
      x:
        track(
          [
            [1.3, 0],
            [2.15, 1],
          ],
          s,
        ) *
        (1 - leaveDesk),
      y:
        track(
          [
            [1.15, 0],
            [2.15, 1, settle],
          ],
          s,
        ) *
        (1 - leaveDesk),
    },
    grip: track(
      [
        [2.62, 1],
        [2.9, 0.1],
        [3.1, 0.1],
        [3.6, 0.45],
        [3.95, 0.45],
        [4.5, 0.6],
      ],
      s,
    ),
    holding: s < CUES.setDown - RETURN_AT,
    // He looks up at the cup as it arrives, and once more when she has gone.
    jeffGlance: track(
      [
        [2.9, 0],
        [3.15, 1],
        [3.7, 1],
        [4.05, 0],
        [5.6, 0],
        [5.8, 0.8],
        [6.15, 0.8],
        [6.42, 0],
      ],
      s,
    ),
    jeffPauses: s >= 2.85 && s < 4.1,
  };
}

export type Pose = WifePose & {
  /** 0 to 1: how far Jeff's eyes have gone to the fresh cup. */
  jeffGlance: number;
  jeffPauses: boolean;
};

/** Her pose `t` seconds into a swap that starts with the mug on `from`. */
export function poseAt(t: number, from: Side): Pose {
  const returning = t >= RETURN_AT;
  const side: Side = returning ? (from === "right" ? "left" : "right") : from;
  const blocking = returning
    ? setDown(t - RETURN_AT, STAND_X[side])
    : pickUp(t, STAND_X[side]);
  const { carried, atDesk, reach, ...rest } = blocking;
  const shoulder = shoulderOf(rest.root);
  const fist = {
    x: lerp(shoulder.x + carried.x, MUG.handle.x + atDesk.x, reach.x),
    y: lerp(shoulder.y + carried.y, MUG.handle.y + atDesk.y, reach.y),
  };
  return { ...rest, side, fist, arm: solveArm(rest.root, fist) };
}

/** Stage x of a point blocked for the right of the desk. */
export const stageX = (x: number, side: Side) =>
  side === "left" ? MIRROR_X - x : x;
