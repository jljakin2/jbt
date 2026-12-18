import { KIDS, type KidPose, type KidSpec } from "../../actors/kid-rig";
import { STAGE, type Side } from "../../geometry";

// A chase in two passes behind Jeff. First the littlest runs across from
// one side to the other, looking back and laughing, with his brothers after
// him. The room is empty for a moment. Then they come back the other way:
// the big two running for it and the little one after them. Everything is
// blocked for a first pass from the left, and mirrored for the other way.

/** Far enough off either side that a whole boy, arms and all, is out. */
const OFFSTAGE = 140;
const FROM = -OFFSTAGE;
const TO = STAGE.width + OFFSTAGE;
/** A boy this far past the frame is out of sight, bar a trailing hand. */
const GONE = 60;

type Role = { speed: number; cadence: number; starts: [number, number] };
// For each boy: how fast he runs across in stage units a second, how many
// strides he takes a second, and when he sets off on each pass. The little
// one has a start on the way out and is well behind on the way back, and
// the big ones are just quick enough that they never quite catch him.
const ROLES: Record<string, Role> = {
  two: { speed: 285, cadence: 2.2, starts: [0.1, 3.43] },
  seven: { speed: 320, cadence: 1.7, starts: [0.55, 2.91] },
  four: { speed: 308, cadence: 1.85, starts: [0.68, 3.11] },
};
/** After the last boy is gone Jeff looks after them, then back to work. */
const LINGER = { hold: 0.2, back: 0.55 };

type Pass = { from: number; until: number; gone: number; way: 1 | -1 };
type Run = { spec: KidSpec; role: Role; passes: [Pass, Pass] };

const RUNS: Run[] = KIDS.map((spec) => {
  const role = ROLES[spec.id];
  const pass = (from: number, way: 1 | -1): Pass => ({
    from,
    until: from + (TO - FROM) / role.speed,
    gone: from + (STAGE.width + GONE - FROM) / role.speed,
    way,
  });
  return {
    spec,
    role,
    passes: [pass(role.starts[0], 1), pass(role.starts[1], -1)],
  };
});

const lastGone = Math.max(...RUNS.map((run) => run.passes[1].gone));
export const DURATION = lastGone + LINGER.hold + LINGER.back + 0.1;
/** When the first pass has left the frame, and when the second comes in. */
export const BEAT = {
  from: Math.max(...RUNS.map((run) => run.passes[0].gone)),
  until: Math.min(
    ...RUNS.map(
      (run) => run.passes[1].from + (OFFSTAGE - GONE) / run.role.speed,
    ),
  ),
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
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
// the little one looks back twice at who is after him, and the eldest
// reaches for him as he closes. On the way back the eldest looks over his
// shoulder at the little one, who runs with both hands out. They change
// over from one to the other while nobody can see them.
const SWAP = { from: BEAT.from - 0.25, until: BEAT.until + 0.2 };
const LULL = (SWAP.from + SWAP.until) / 2;
const ACTING: Record<
  string,
  Partial<Record<"back" | "reach" | "laugh", Key[]>>
> = {
  two: {
    back: [
      [0.7, 0],
      [1.1, 1],
      [1.3, 1],
      [1.7, 0],
      [1.8, 0],
      [2.2, 1],
      [2.6, 0],
    ],
    reach: [
      [SWAP.from, 0],
      [SWAP.until, 1],
    ],
    laugh: [
      [SWAP.from, 1],
      [SWAP.until, 0.6],
    ],
  },
  seven: {
    reach: [
      [1.4, 0],
      [1.9, 0.8],
      [2.35, 0.8],
      [2.75, 0],
    ],
    back: [
      [3.5, 0],
      [3.9, 1],
      [4.2, 1],
      [4.6, 0],
    ],
    laugh: [
      [SWAP.from, 0.3],
      [SWAP.until, 0.9],
    ],
  },
  four: {
    laugh: [[0, 0.6]],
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

/** The whole scene at `t`, for boys who first come in by `enter`. */
export function frameAt(t: number, enter: Side): KidsRunFrame {
  const flip = enter === "left" ? 1 : -1;

  const kids = RUNS.map(({ spec, role, passes }) => {
    const pass = t < passes[0].until ? passes[0] : passes[1];
    const run = clamp((t - pass.from) / (pass.until - pass.from));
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
      } satisfies KidPose,
    };
  });

  // Jeff looks to where they come in, follows them across and looks after
  // them; comes most of the way back to the screen in the lull, then does
  // the same the other way.
  const inSight = Math.min(
    ...RUNS.map((run) => run.passes[0].from + OFFSTAGE / run.role.speed),
  );
  const back = lastGone + LINGER.hold;
  const across = track(
    [
      [inSight, 0],
      [inSight + 0.45, -0.7],
      [inSight + 0.55, -0.7],
      [inSight + 1.45, 1],
      [SWAP.until + 0.3, 1],
      [SWAP.until + 1.5, -1],
      [back, -1],
      [back + LINGER.back, 0],
    ],
    t,
  );
  const down = track(
    [
      [inSight, 0],
      [inSight + 0.6, 1],
      [SWAP.from, 1],
      [LULL, 0.4],
      [SWAP.until, 1],
      [back, 1],
      [back + LINGER.back, 0],
    ],
    t,
  );

  return {
    kids,
    jeff: {
      across,
      down,
      typing: t < inSight || t > back + LINGER.back - 0.05,
    },
  };
}
