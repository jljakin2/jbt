// Samples the whole run, both ways round, and fails if a boy ever pops,
// shows where he should be hidden, stops where he cannot be seen or leaves
// the stage empty for long. Run it with:
//   npx esbuild components/hero-scene/vignettes/kids-run/timeline.check.ts --bundle --platform=node | node
import { FACE, kidFigure } from "../../actors/kid-rig";
import { EDGE_FADE, STAGE, type Side } from "../../geometry";
import { DURATION, PEEK_X, frameAt } from "./timeline";

const FPS = 240;
/** The widest any boy is, either side of his neck, arms out. */
const HALF_WIDTH = 70;
// Jeff: the outside of his upper arms, his shoulders at their highest, and
// the stretch where a boy's head would show beside Jeff's own.
const JEFF = { left: 127, right: 360, shoulders: 192, behind: [170, 317] };
/** The most anything may change in one sample, as a rate per second. */
const LIMITS = { x: 200, y: 560, look: 60, chinUp: 30, hands: 400, glance: 20 };
/** The longest the stage may stand empty between the first boy and the last. */
const EMPTY = 0.4;
/** How long each runner must be seen upright, either side of Jeff. */
const UPRIGHT = 0.54;

const worst = {
  x: 0,
  y: 0,
  look: 0,
  chinUp: 0,
  hands: 0,
  glance: 0,
  cover: Infinity,
  empty: 0,
  upright: Infinity,
};
const stops: Record<string, number> = {};
const failures: string[] = [];
const fail = (side: Side, t: number, what: string) =>
  failures.push(`${side} ${t.toFixed(3)}s: ${what}`);

(["left", "right"] as Side[]).forEach((enter) => {
  const duration = DURATION[enter];
  const upright: Record<string, { before: number; after: number }> = {};
  let before: ReturnType<typeof frameAt> | null = null;
  let seenAt: number | null = null;
  let stopped = 0;

  for (let i = 0; i <= Math.ceil(duration * FPS); i++) {
    const t = Math.min(i / FPS, duration);
    const frame = frameAt(t, enter);
    let anyoneSeen = false;

    frame.kids.forEach(({ spec, pose }, k) => {
      const figure = kidFigure(spec);
      const y = figure.neckY + figure.duck * pose.duck;
      const face = FACE * figure.headScale;
      const top = y - 6 + figure.headY * 0.985 - 36 * figure.headScale;

      const offstage =
        pose.x + HALF_WIDTH <= 0 || pose.x - HALF_WIDTH >= STAGE.width;
      if (t === duration && !offstage) {
        fail(enter, t, `${spec.id} is on stage at x ${pose.x.toFixed(1)}`);
      }

      // Beside Jeff's head, the top of his hair stays under Jeff's shoulders.
      if (pose.x >= JEFF.behind[0] && pose.x <= JEFF.behind[1]) {
        worst.cover = Math.min(worst.cover, top - JEFF.shoulders);
        if (top < JEFF.shoulders) {
          fail(enter, t, `${spec.id} shows beside Jeff's head`);
        }
      }

      // Seen: the middle of his face inside the soft edges, and not behind
      // Jeff.
      const inFrame = pose.x > EDGE_FADE && pose.x < STAGE.width - EDGE_FADE;
      const behindJeff =
        pose.x + face > JEFF.left &&
        pose.x - face < JEFF.right &&
        top > JEFF.shoulders;
      const seen = inFrame && !behindJeff;
      if (i === 0 && seen)
        fail(enter, t, `${spec.id} is in sight at the start`);
      // The little one never goes near the cup: he stays on the far side.
      if (
        spec.gait === "toddle" &&
        seen &&
        (pose.x - STAGE.width / 2) * pose.direction < 0
      ) {
        fail(enter, t, `${spec.id} is in sight on the cup's side`);
      }
      if (seen) anyoneSeen = true;

      // Upright counts from where the edge shows him at half strength.
      const halfShown =
        pose.x > EDGE_FADE / 2 && pose.x < STAGE.width - EDGE_FADE / 2;
      if (spec.gait === "run" && halfShown && pose.duck < 0.05) {
        const sides = (upright[spec.id] ??= { before: 0, after: 0 });
        const passed = (pose.x - STAGE.width / 2) * pose.direction > 0;
        sides[passed ? "after" : "before"] += 1 / FPS;
      }

      if (pose.effort === 0 && seen) {
        stopped++;
        stops[`${enter} ${spec.id}`] = pose.x;
        const clear =
          pose.x - face >= EDGE_FADE &&
          pose.x + face <= STAGE.width - EDGE_FADE &&
          (pose.x + face <= JEFF.left || pose.x - face >= JEFF.right);
        if (!clear) fail(enter, t, `${spec.id} stops with his face covered`);
        if (figure.duck * pose.duck > 0.5)
          fail(enter, t, `${spec.id} stops ducked`);
      } else if (pose.lid > 0 && seen) {
        fail(enter, t, `${spec.id} blinks on the run`);
      }

      if (before) {
        const was = before.kids[k].pose;
        const wasY = figure.neckY + figure.duck * was.duck;
        const forward = (pose.x - was.x) * pose.direction;
        if (forward < -1e-9) fail(enter, t, `${spec.id} goes backwards`);
        const steps = {
          x: Math.abs(pose.x - was.x),
          y: Math.abs(y - wasY),
          look: Math.hypot(pose.look.x - was.look.x, pose.look.y - was.look.y),
          chinUp: Math.abs(pose.chinUp - was.chinUp),
          hands: Math.max(
            Math.abs(pose.hands.lead - was.hands.lead),
            Math.abs(pose.hands.trail - was.hands.trail),
          ),
        };
        (Object.keys(steps) as (keyof typeof steps)[]).forEach((part) => {
          const rate = steps[part] * FPS;
          worst[part] = Math.max(worst[part], rate);
          if (rate > LIMITS[part]) {
            fail(enter, t, `${spec.id} ${part} moves at ${rate.toFixed(0)}/s`);
          }
        });
      }
    });

    if (anyoneSeen) {
      if (seenAt !== null) {
        worst.empty = Math.max(worst.empty, t - seenAt);
        if (t - seenAt > EMPTY + 1 / FPS) {
          fail(enter, t, `nobody was in sight for ${(t - seenAt).toFixed(2)}s`);
        }
      }
      seenAt = t;
    }

    const { across, down, turned, typing } = frame.jeff;
    if (before) {
      const rate =
        Math.hypot(
          across - before.jeff.across,
          down - before.jeff.down,
          turned - before.jeff.turned,
        ) * FPS;
      worst.glance = Math.max(worst.glance, rate);
      if (rate > LIMITS.glance) fail(enter, t, "Jeff's eyes jump");
    }
    if ((i === 0 || t === duration) && (across || down || turned || !typing)) {
      fail(enter, t, "Jeff is not back at work");
    }
    before = frame;
  }

  Object.entries(upright).forEach(([id, sides]) => {
    worst.upright = Math.min(worst.upright, sides.before, sides.after);
    console.log(
      `${enter} ${id} upright in sight: ${sides.before.toFixed(2)}s before Jeff, ${sides.after.toFixed(2)}s after`,
    );
    if (Math.min(sides.before, sides.after) < UPRIGHT) {
      fail(enter, 0, `${id} is not upright for ${UPRIGHT}s each side`);
    }
  });
  if (!stopped) fail(enter, 0, "nobody stops by Jeff");
  const want = PEEK_X[enter === "left" ? "right" : "left"];
  const got = stops[`${enter} two`];
  if (got === undefined || Math.abs(got - want) > 0.5) {
    fail(enter, 0, `the toddler stops at ${got}, not ${want}`);
  }
});

console.log("duration", DURATION);
console.log("worst", worst);
console.log("stops", stops);
if (failures.length) {
  console.error(failures.slice(0, 20).join("\n"));
  console.error(`${failures.length} failures`);
  process.exit(1);
}
console.log("ok");
