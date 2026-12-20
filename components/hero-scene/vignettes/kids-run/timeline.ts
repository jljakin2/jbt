import { KIDS, type KidPose, type KidSpec } from "../../actors/kid-rig";
import { STAGE, type Side } from "../../geometry";

// A chase in two passes behind Jeff. First the littlest runs across from
// one side to the other, looking back and laughing, with his brothers after
// him. The room is empty for a moment. Then they come back the other way:
// the big two running for it, and after them the little one, dressed as a
// dinosaur and waving a pool noodle over his head. Everything is blocked
// for a first pass from the left, and mirrored for the other way.

/**
 * A boy whose middle is this far past the frame's edge is out of sight, his
 * arms and whatever he carries with him.
 */
export const GONE = 175;
/** Where each boy waits and where he stops: an arm's reach further out. */
const OFFSTAGE = GONE + 35;
const FROM = -OFFSTAGE;
const TO = STAGE.width + OFFSTAGE;

type Role = {
  speeds: [number, number];
  cadence: number;
  starts: [number, number];
};
// For each boy: how fast he runs across on each pass in stage units a
// second, how many strides he takes a second, and when he sets off on each
// pass. The little one has a start on the way out, and the big ones are
// just quick enough that they never quite catch him. On the way back he is
// slower in his suit, and has the room to himself by the end of it.
const ROLES: Record<string, Role> = {
  two: { speeds: [400, 390], cadence: 2.5, starts: [0.02, 3.18] },
  seven: { speeds: [445, 445], cadence: 1.95, starts: [0.37, 2.77] },
  four: { speeds: [435, 435], cadence: 2.2, starts: [0.53, 2.93] },
};
/** How many times a second the dinosaur waves his noodle. */
const WAVES = 1.7;
/**
 * Jeff watches the last boy to the frame's edge, and then goes back to his
 * work: how long his eyes take to get there, and how long the scene runs on
 * once they have.
 */
const LINGER = { back: 0.38, after: 0.03 };

type Pass = {
  from: number;
  until: number;
  gone: number;
  speed: number;
  way: 1 | -1;
};
type Run = { spec: KidSpec; role: Role; passes: [Pass, Pass] };

const RUNS: Run[] = KIDS.map((spec) => {
  const role = ROLES[spec.id];
  const pass = (i: 0 | 1): Pass => ({
    from: role.starts[i],
    until: role.starts[i] + (TO - FROM) / role.speeds[i],
    gone: role.starts[i] + (STAGE.width + GONE - FROM) / role.speeds[i],
    speed: role.speeds[i],
    way: i ? -1 : 1,
  });
  return { spec, role, passes: [pass(0), pass(1)] };
});

const last = RUNS.reduce((a, b) =>
  a.passes[1].gone > b.passes[1].gone ? a : b,
).passes[1];
const lastGone = last.gone;
/** When Jeff stops watching the last boy: as he gets to the room's edge. */
const lastLeaves = last.gone - LINGER.back;
export const DURATION = lastLeaves + LINGER.back + LINGER.after;
/** When the first pass has left the frame, and when the second comes in. */
export const BEAT = {
  from: Math.max(...RUNS.map((run) => run.passes[0].gone)),
  until: Math.min(
    ...RUNS.map(
      (run) => run.passes[1].from + (OFFSTAGE - GONE) / run.passes[1].speed,
    ),
  ),
};

const inOut = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
type Key = [time: number, value: number];

function track(keys: Key[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (t < t1) {
      const [t0, v0] = keys[i - 1];
      return v0 + (v1 - v0) * inOut((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}

// What each boy does with his head and arms, by the clock. On the way out
// the little one looks back at who is after him, and the eldest reaches
// for him as he closes. On the way back the big two look over their
// shoulders at what is coming, the eldest laughing and the middle one not
// so sure, one after the other. They change over from one to the other
// while nobody can see them.
const SWAP = { from: BEAT.from - 0.25, until: BEAT.until + 0.2 };
const LULL = (SWAP.from + SWAP.until) / 2;
type Act = "back" | "reach" | "laugh" | "scare";
const ACTING: Record<string, Partial<Record<Act, Key[]>>> = {
  two: {
    back: [
      [0.53, 0],
      [0.98, 1],
      [1.14, 1],
      [1.59, 0],
    ],
    laugh: [[0, 1]],
  },
  seven: {
    reach: [
      [0.86, 0],
      [1.31, 0.8],
      [1.54, 0.8],
      [1.99, 0],
    ],
    back: [
      [2.75, 0],
      [3.2, 1],
      [3.4, 1],
      [3.85, 0],
    ],
    laugh: [
      [SWAP.from, 0.3],
      [SWAP.until, 1],
    ],
  },
  four: {
    back: [
      [3.01, 0],
      [3.46, 1],
      [3.63, 1],
      [4.08, 0],
    ],
    laugh: [
      [SWAP.from, 0.6],
      [SWAP.until, 0.2],
    ],
    scare: [
      [SWAP.from, 0],
      [SWAP.until, 1],
    ],
  },
};

export type KidsRunFrame = {
  kids: { spec: KidSpec; pose: KidPose }[];
  /**
   * Jeff: his eyes across, from -1 at the side the boys first come in by to
   * 1 at the side they first leave by, and how far down they are, to 1.
   */
  jeff: { across: number; down: number; typing: boolean };
};

/** How far inside the frame a boy has to be before his arms are fully out. */
const ELBOW_ROOM = 69;
/** And how far inside it he is before they start to come out at all. */
const HEAD_IN = 4;

// A boy's arms reach further than the rest of him, so they stay tucked in
// while he is at the edge of the picture and come out once he is well in.
function tuckAt(x: number) {
  const inside = Math.min(x, STAGE.width - x);
  return (
    1 -
    inOut(Math.min(1, Math.max(0, (inside - HEAD_IN) / (ELBOW_ROOM - HEAD_IN))))
  );
}

/** The whole scene at `t`, for boys who first come in by `enter`. */
export function frameAt(t: number, enter: Side): KidsRunFrame {
  const flip = enter === "left" ? 1 : -1;

  const kids = RUNS.map(({ spec, role, passes }) => {
    const returning = t >= passes[1].from;
    const pass = passes[returning ? 1 : 0];
    // He waits where he first comes in from, and once past the far side he
    // keeps going until it is time to come back.
    const run = Math.max(0, (t - pass.from) / (pass.until - pass.from));
    const travelled = run * (TO - FROM);
    const blocked = pass.way === 1 ? FROM + travelled : TO - travelled;
    const acting = ACTING[spec.id];
    return {
      spec,
      pose: {
        x: flip === 1 ? blocked : STAGE.width - blocked,
        direction: (pass.way * flip) as 1 | -1,
        stride: (Math.max(0, t - pass.from) * role.cadence) % 1,
        effort: 1,
        back: acting.back ? track(acting.back, t) : 0,
        reach: acting.reach ? track(acting.reach, t) : 0,
        laugh: acting.laugh ? track(acting.laugh, t) : 0,
        scare: acting.scare ? track(acting.scare, t) : 0,
        tuck: tuckAt(blocked),
        dressed: returning && spec.costume !== undefined,
        wave: (t * WAVES) % 1,
      } satisfies KidPose,
    };
  });

  // Jeff looks to where they come in, follows them across and looks after
  // them; comes most of the way back to the screen in the lull, then
  // follows them back the other way, watches the last of them to the
  // frame's edge, and is at his work again a moment after he has gone.
  const inSight = Math.min(
    ...RUNS.map((run) => run.passes[0].from + OFFSTAGE / run.passes[0].speed),
  );
  const back = lastLeaves + LINGER.back;
  const across = track(
    [
      [inSight, 0],
      [inSight + 0.35, -0.7],
      [inSight + 0.4, -0.7],
      [inSight + 1.35, 1],
      [SWAP.until + 0.1, 1],
      [lastLeaves - 0.2, -1],
      [lastLeaves, -1],
      [back, 0],
    ],
    t,
  );
  const down = track(
    [
      [inSight, 0],
      [inSight + 0.45, 1],
      [SWAP.from, 1],
      [LULL, 0.4],
      [SWAP.until, 1],
      // His eyes come up as the last of them goes, before they come across.
      [lastLeaves - 0.3, 1],
      [lastLeaves + 0.3, 0],
    ],
    t,
  );

  return {
    kids,
    jeff: {
      across,
      down,
      typing: t < inSight || t > lastGone,
    },
  };
}

// Afterwards the dinosaur comes back by himself. He has crept along behind
// the desk, out of sight, to beside his father, and pops up there with his
// noodle held high; they smile at each other, and he drops out of sight
// again.

/** How long the pop-up takes, from the end of the chase. */
export const PEEK_DURATION = 3.1;
/** Where he comes up, on the left: clear of the cup and of his father's arm. */
const PEEK_AT = { left: 26, right: 406 };
/** How far down he is while he hides: his noodle with him. */
const HIDDEN = 215;
/** Where Jeff's eyes and head go for him, for a boy on his left. */
const AT_HIM = { gaze: { x: -8, y: 2.6 }, tilt: -5, lift: 1.5 };

export type PeekFrame = {
  spec: KidSpec;
  pose: KidPose;
  /** How far below where he stands he is. */
  down: number;
  jeff: {
    gaze: { x: number; y: number };
    tilt: number;
    lift: number;
    typing: boolean;
  };
};

/** The pop-up `u` seconds after the chase ends, beside the end he left by. */
export function peekAt(u: number, side: Side): PeekFrame {
  const spec = KIDS.find((kid) => kid.costume !== undefined)!;
  const way = side === "left" ? 1 : -1;
  const looks = track(
    [
      [0.5, 0],
      [0.72, 1],
      [2.45, 1],
      [2.8, 0],
    ],
    u,
  );
  return {
    spec,
    pose: {
      x: PEEK_AT[side],
      // He faces his father.
      direction: way,
      stride: 0,
      effort: 0,
      back: 0,
      reach: 0,
      tuck: 1,
      laugh: track(
        [
          [0.85, 0.2],
          [1.2, 1],
        ],
        u,
      ),
      scare: 0,
      dressed: true,
      wave: 0,
    },
    // Up with a little too much go in it, and settling; down quicker.
    down: track(
      [
        [0.3, HIDDEN],
        [0.72, -6],
        [0.9, 0],
        [2.4, 0],
        [2.75, HIDDEN],
      ],
      u,
    ),
    jeff: {
      gaze: {
        x: way * AT_HIM.gaze.x * looks,
        y: AT_HIM.gaze.y * looks,
      },
      tilt: way * AT_HIM.tilt * looks,
      lift: AT_HIM.lift * looks,
      typing: u < 0.5 || u > 2.8,
    },
  };
}
