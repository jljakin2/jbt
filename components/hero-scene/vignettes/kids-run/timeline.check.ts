// Samples the whole chase, both ways round, and fails if it is not the
// scene it is meant to be: the little one chased across, an empty room for
// a moment, then the big two chased back the other way by the little one
// in his costume; nobody popping or jumping, and Jeff back at work when it
// is over. Run it with:
//   npx esbuild components/hero-scene/vignettes/kids-run/timeline.check.ts --bundle --platform=node | node
import { STAGE, type Side } from "../../geometry";
import { DURATION, frameAt, GONE } from "./timeline";

const FPS = 240;
/** The most anything may change in one sample, as a rate per second. */
const LIMITS = { x: 520, acting: 8, glance: 8 };
/** How long the room stands empty between the passes. */
const BEAT = [0.35, 0.7];
/** The longest it may stand empty at any other time once the scene is on. */
const EMPTY = 0.2;
/** The least room between the little one and whoever is nearest him. */
const APART = 55;
const LENGTH = [4.6, 4.8];
/**
 * The longest the scene may run on once the last of them is out of sight:
 * as long as Jeff's eyes take to come back from watching him go.
 */
const TAIL = 0.25;

const inFrame = (x: number) => x > 0 && x < STAGE.width;
// The picture shows people some way past the frame itself.
const inSight = (x: number) => x > -GONE && x < STAGE.width + GONE;
const worst = { x: 0, acting: 0, glance: 0, apart: Infinity };
const failures: string[] = [];
const fail = (side: Side, t: number, what: string) =>
  failures.push(`${side} ${t.toFixed(3)}s: ${what}`);

(["left", "right"] as Side[]).forEach((enter) => {
  const out = enter === "left" ? 1 : -1;
  let before: ReturnType<typeof frameAt> | null = null;
  /** Stretches with nobody in sight, once someone has been. */
  const lulls: { from: number; until: number }[] = [];
  let emptySince: number | null = null;
  let begun = false;
  let lastSeen = 0;
  const passes: number[] = [];
  /** How many of them are seen dressed up on the way back. */
  let costumes = 0;

  for (let i = 0; i <= Math.ceil(DURATION * FPS); i++) {
    const t = Math.min(i / FPS, DURATION);
    const frame = frameAt(t, enter);
    const seen = frame.kids.filter(({ pose }) => inFrame(pose.x));

    const sighted = frame.kids.filter(({ pose }) => inSight(pose.x));

    if ((i === 0 || t === DURATION) && sighted.length) {
      fail(enter, t, `${sighted[0].spec.id} is in sight`);
    }

    // The room is empty only when nobody shows at all, past the frame or in.
    if (sighted.length) {
      if (emptySince !== null && begun) {
        lulls.push({ from: emptySince, until: t });
      }
      emptySince = null;
      begun = true;
      lastSeen = t;
    } else if (emptySince === null) {
      emptySince = t;
    }

    if (seen.length) {
      const way = seen[0].pose.direction;
      const dressed = seen.filter(({ pose }) => pose.dressed);
      if (way === -out) costumes = Math.max(costumes, dressed.length);
      if (seen.some(({ pose }) => pose.direction !== way)) {
        fail(enter, t, "they are running both ways at once");
      }
      if (passes[passes.length - 1] !== way) passes.push(way);

      // On the way out the little one is in front of everyone in the frame;
      // on the way back he is behind them. Nobody runs through him.
      const little = frame.kids.find(({ spec }) => spec.gait === "toddle")!;
      frame.kids.forEach(({ spec, pose }) => {
        if (spec === little.spec || !inFrame(pose.x)) return;
        if (pose.direction !== little.pose.direction) return;
        const ahead = (little.pose.x - pose.x) * way;
        worst.apart = Math.min(worst.apart, Math.abs(ahead));
        const chased = way === out;
        if (chased ? ahead < APART : ahead > -APART) {
          fail(
            enter,
            t,
            `${spec.id} is ${ahead.toFixed(0)} behind the toddler`,
          );
        }
      });
    }

    if (before) {
      frame.kids.forEach(({ spec, pose }, k) => {
        const was = before!.kids[k].pose;
        // He changes where nobody can see him, and only for the way back.
        if (pose.dressed !== was.dressed && inSight(pose.x)) {
          fail(enter, t, `${spec.id} changes in sight`);
        }
        if (pose.dressed && pose.direction === out) {
          fail(enter, t, `${spec.id} is dressed up on the way out`);
        }
        // Between the passes he is taken round to the other side, off stage.
        const parked = !inFrame(pose.x) && !inFrame(was.x);
        const rates = {
          x: parked ? 0 : Math.abs(pose.x - was.x) * FPS,
          acting:
            Math.max(
              Math.abs(pose.back - was.back),
              Math.abs(pose.reach - was.reach),
              Math.abs(pose.laugh - was.laugh),
              Math.abs(pose.scare - was.scare),
            ) * FPS,
        };
        (Object.keys(rates) as (keyof typeof rates)[]).forEach((part) => {
          worst[part] = Math.max(worst[part], rates[part]);
          if (rates[part] > LIMITS[part]) {
            fail(enter, t, `${spec.id} ${part} at ${rates[part].toFixed(0)}/s`);
          }
        });
      });
      const glance =
        Math.hypot(
          frame.jeff.across - before.jeff.across,
          frame.jeff.down - before.jeff.down,
        ) * FPS;
      worst.glance = Math.max(worst.glance, glance);
      if (glance > LIMITS.glance) fail(enter, t, "Jeff's eyes jump");
    }

    const { across, down, typing } = frame.jeff;
    if ((i === 0 || t === DURATION) && (across || down || !typing)) {
      fail(enter, t, "Jeff is not back at work");
    }
    if (seen.length && typing) fail(enter, t, "Jeff types through it");
    before = frame;
  }

  if (passes.length !== 2 || passes[0] !== out || passes[1] !== -out) {
    fail(enter, 0, `the passes run ${passes.join(", ")}`);
  }
  if (DURATION - lastSeen > TAIL) {
    fail(enter, lastSeen, "the scene runs on with nobody in it");
  }
  if (costumes !== 1) fail(enter, 0, `${costumes} come back dressed up`);
  const beat = lulls.filter(({ from, until }) => until - from > EMPTY);
  lulls.forEach(({ from, until }) => {
    const long = until - from;
    if (long > EMPTY && (long < BEAT[0] || long > BEAT[1])) {
      fail(enter, from, `the room is empty for ${long.toFixed(2)}s`);
    }
  });
  if (beat.length !== 1) fail(enter, 0, `${beat.length} beats, not one`);
  console.log(
    enter,
    "beat",
    beat.map(({ from, until }) => `${from.toFixed(2)} to ${until.toFixed(2)}s`),
  );
});

if (DURATION < LENGTH[0] || DURATION > LENGTH[1]) {
  failures.push(`the scene is ${DURATION.toFixed(2)}s long`);
}
console.log("duration", DURATION.toFixed(2));
console.log("worst", worst);
if (failures.length) {
  console.error(failures.slice(0, 20).join("\n"));
  console.error(`${failures.length} failures`);
  process.exit(1);
}
console.log("ok");
