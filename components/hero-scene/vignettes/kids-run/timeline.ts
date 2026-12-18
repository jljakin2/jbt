import { KIDS, type KidPose, type KidSpec } from "../../actors/kid-rig";
import { STAGE, type Side } from "../../geometry";

// The boys run through the room behind Jeff, biggest first, coming in past
// the cup. The big ones run in upright, duck behind their dad and come up
// running on the far side. The littlest is slower: he turns up at his dad's
// far elbow, where there is nothing in the way, stops for a look, waves and
// toddles off after them. Everything is blocked left to right, in distance
// from where they set off, and mirrored for the other way.

/** Far enough off either side that a whole boy is out of the frame. */
const OFFSTAGE = 70;
const FROM = -OFFSTAGE;
const TO = STAGE.width + OFFSTAGE;

/** Per centimetre of boy: his speed, and the ground two of his steps cover. */
const GAITS: Record<KidSpec["gait"], { speed: number; stride: number }> = {
  run: { speed: 1.46, stride: 0.74 },
  toddle: { speed: 1.4, stride: 0.6 },
};
const HEAD_START = 0.1;
/** Each boy sets off this long after the one ahead of him. */
const GAP = 0.45;

// Jeff as the boys meet him, in stage units whichever way they run: they
// are right down between `hidden`, and upright again `rise` either side.
const JEFF = { hidden: [177, 310], rise: 55 } as const;
// Where the toddler stops: in the open, beside the elbow on the side the
// boys leave by, his face clear of Jeff's arm and of the edge.
export const PEEK_X: Record<Side, number> = { left: 86, right: 392 };
const PEEK = { hold: 0.55, brake: 0.3, after: 0.15 };
/** Where he waits out of sight: behind the middle of his dad. */
const BEHIND_JEFF = 243;
/** His eyes get to his dad a moment after his feet stop. */
const LOOK_LAG = 0.14;

/** A stretch of time over which his speed changes evenly from v0 to v1. */
type Leg = { t0: number; t1: number; d0: number; v0: number; v1: number };

type Run = {
  spec: KidSpec;
  speed: number;
  stride: number;
  legs: Leg[];
  /** When he starts to slow for his stop, and when he sets off again. */
  stop?: { at: number; until: number };
  /** When he is last seen. */
  gone: number;
};

const forRunner = (from: number, speed: number) => {
  const legs: Leg[] = [
    { t0: from, t1: from + (TO - FROM) / speed, d0: 0, v0: speed, v1: speed },
  ];
  return { legs, gone: from + (STAGE.width - FROM) / speed };
};

// The toddler is behind Jeff from the start. He sets off in time to reach
// his stop just after the first boy has gone by it.
function forToddler(
  speed: number,
  enter: Side,
  leader: { from: number; speed: number },
) {
  const blocked = (x: number) => (enter === "left" ? x : STAGE.width - x);
  const peek = blocked(PEEK_X[enter === "left" ? "right" : "left"]);
  const start = blocked(BEHIND_JEFF) - FROM;
  const at = leader.from + (peek - FROM) / leader.speed + PEEK.after;
  const ramp = (speed * PEEK.brake) / 2;
  const cruise = (peek - FROM - start - 2 * ramp) / speed;

  const legs: Leg[] = [];
  let t = at - cruise - PEEK.brake;
  let d = start;
  const leg = (seconds: number, v0: number, v1 = v0) => {
    legs.push({ t0: t, t1: t + seconds, d0: d, v0, v1 });
    t += seconds;
    d += ((v0 + v1) / 2) * seconds;
  };
  leg(PEEK.brake, 0, speed);
  leg(cruise, speed);
  leg(PEEK.brake, speed, 0);
  leg(PEEK.hold, 0);
  const until = t;
  leg(PEEK.brake, 0, speed);
  const gone = t + (STAGE.width - FROM - d) / speed;
  leg((TO - FROM - d) / speed, speed);
  return { legs, stop: { at, until }, gone };
}

/** The runs for a cast, tallest first, for boys who come in by `enter`. */
export function blockRuns(enter: Side, kids: KidSpec[] = KIDS): Run[] {
  const cast = [...kids].sort((a, b) => b.height - a.height);
  const speedOf = (spec: KidSpec) => GAITS[spec.gait].speed * spec.height;
  const leader = { from: HEAD_START, speed: speedOf(cast[0]) };
  return cast.map((spec, i) => {
    const speed = speedOf(spec);
    return {
      spec,
      speed,
      stride: GAITS[spec.gait].stride * spec.height,
      ...(spec.gait === "toddle"
        ? forToddler(speed, enter, leader)
        : forRunner(HEAD_START + GAP * i, speed)),
    };
  });
}

/** How far he has come by `t`, and how hard he is running. */
function running({ legs, speed }: Run, t: number) {
  const first = legs[0];
  if (t <= first.t0) return { travelled: first.d0, effort: first.v0 / speed };
  const leg = legs.find((l) => t < l.t1);
  if (!leg) return { travelled: TO - FROM, effort: 1 };
  const u = t - leg.t0;
  const span = leg.t1 - leg.t0;
  return {
    travelled: leg.d0 + leg.v0 * u + ((leg.v1 - leg.v0) * u * u) / (2 * span),
    effort: (leg.v0 + ((leg.v1 - leg.v0) * u) / span) / speed,
  };
}

const RUNS: Record<Side, Run[]> = {
  left: blockRuns("left"),
  right: blockRuns("right"),
};
/** After the last boy is gone Jeff looks after them, then back to work. */
const LINGER = { hold: 0.25, back: 0.4 };
const lastGone = (runs: Run[]) => Math.max(...runs.map((run) => run.gone));
const over = (runs: Run[]) =>
  Math.max(
    lastGone(runs) + LINGER.hold + LINGER.back,
    ...runs.map((run) => run.legs[run.legs.length - 1].t1),
  ) + 0.1;
export const DURATION: Record<Side, number> = {
  left: over(RUNS.left),
  right: over(RUNS.right),
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
/** Gentler than the eyes' ease: a body takes longer to turn round. */
const smooth = (v: number) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};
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

/** How far down a boy at `x` is: 1 wherever Jeff's shoulders would show him. */
function ducked(x: number) {
  const [from, to] = JEFF.hidden;
  const outside = Math.max(from - x, x - to, 0);
  return smooth(1 - outside / JEFF.rise);
}

export type KidsRunFrame = {
  kids: { spec: KidSpec; pose: KidPose }[];
  /**
   * Jeff, each from 0 to 1: his eyes across toward the side the boys leave
   * by, his eyes down, and his head turned to the little one.
   */
  jeff: { across: number; down: number; turned: number; typing: boolean };
};

/** The whole scene at `t`, for boys who come in by `enter`. */
export function frameAt(
  t: number,
  enter: Side,
  runs: Run[] = RUNS[enter],
): KidsRunFrame {
  const direction = enter === "left" ? 1 : -1;
  const visit = runs.find((run) => run.stop)?.stop;
  const gone = lastGone(runs);

  const kids = runs.map((run) => {
    const { travelled, effort } = running(run, t);
    const x =
      direction === 1 ? FROM + travelled : STAGE.width - FROM - travelled;
    const { stop } = run;
    // Stopped, he looks back and up at his dad, lets the hand nearest him
    // drop and blinks. As he goes he waves the other one.
    const up = stop ? 1 - running(run, t - LOOK_LAG).effort : 0;
    const blink = stop
      ? clamp(1 - Math.abs(t - (stop.at + stop.until) / 2 - 0.2) / 0.07)
      : 0;
    const resting = stop
      ? smooth((t - stop.at - 0.1) / 0.5) *
        (1 - smooth((t - stop.until + 0.05) / 0.5))
      : 0;
    const waving = stop
      ? Math.min(
          clamp((t - stop.until + 0.45) / 0.15),
          clamp((stop.until + 0.45 - t) / 0.2),
        )
      : 0;
    return {
      spec: run.spec,
      pose: {
        x,
        direction,
        stride: travelled / run.stride,
        effort,
        duck: ducked(x),
        look: { x: 4.5 - 8 * smooth(up), y: -0.5 - 2.5 * up },
        chinUp: 5 * up,
        hands: {
          lead: stop
            ? 15 * waving * Math.sin(2 * Math.PI * 3.3 * (t - stop.until))
            : 0,
          trail: 112 * resting,
        },
        lid: blink,
      } satisfies KidPose,
    };
  });

  // Jeff looks up as the first boy comes out from behind him, then down at
  // the little one who has stopped at his elbow, and turns his head to him
  // a little. He watches him go, looks after them all for a moment and
  // comes back to the screen.
  const leader = runs[0];
  const out =
    leader.legs[0].t0 + (JEFF.hidden[1] + JEFF.rise / 2 - FROM) / leader.speed;
  const leave = gone + LINGER.hold;
  const across = track(
    [
      [out - 0.1, 0],
      [out + 0.3, 1],
      [leave, 1],
      [leave + LINGER.back, 0],
    ],
    t,
  );
  const down = visit
    ? track(
        [
          [visit.at + 0.1, 0],
          [visit.at + 0.5, 1],
          [visit.until + 0.3, 1],
          [visit.until + 0.8, 0.2],
          [leave, 0.2],
          [leave + LINGER.back, 0],
        ],
        t,
      )
    : 0;
  const turned = visit
    ? track(
        [
          [visit.at + 0.2, 0],
          [visit.at + 0.75, 1],
          [visit.until + 0.4, 1],
          [leave + LINGER.back - 0.1, 0],
        ],
        t,
      )
    : 0;

  return {
    kids,
    jeff: {
      across,
      down,
      turned,
      typing: t < out || t > leave + LINGER.back - 0.05,
    },
  };
}
