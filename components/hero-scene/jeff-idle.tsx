"use client";

import { useEffect, useRef } from "react";
import { poseJeff, restJeff, type JeffPose } from "./jeff";
import { useStage } from "./stage";

/** Milliseconds, each wait drawn at random between its two ends. */
const TYPING = [5_000, 15_000];
const BREAK = [1_500, 3_000];

// The small breaks he takes from typing. `toCup` is 1 for the side of the
// desk the mug is on and -1 for the other.
const BREAKS: ((toCup: number) => JeffPose)[] = [
  // Up and away to one side, thinking.
  () => ({ gaze: { x: -4.6, y: -2.4 }, tilt: -5, lift: 1 }),
  // The other way, with less of a tilt.
  () => ({ gaze: { x: 4.6, y: -2.2 }, tilt: 3.6, lift: 1 }),
  // A look at the coffee.
  (toCup) => ({ gaze: { x: 6 * toCup, y: 3 }, tilt: 3 * toCup }),
  // Sits up and looks straight over the screen.
  () => ({ gaze: { x: 0.5, y: -2 }, lift: 2.6 }),
  // Head down, reading back what he just wrote.
  () => ({ gaze: { x: -2, y: 3 }, tilt: 2, lift: -1.6 }),
];

/**
 * For the director, so a scene never starts on top of a break: when the
 * break he is on, or the last one he took, is over, by the page's clock; and
 * `held`, which it sets while a scene is on its way, so he starts no new one.
 */
export const jeffBreaks = { over: 0, held: false };

const between = ([min, max]: number[]) => min + Math.random() * (max - min);

// Jeff's own life between vignettes: he types for a while, stops to think,
// and goes back to it. It costs one timer, and it stands down whenever the
// stage is not playing or a vignette has him.
export function JeffIdle() {
  const { frame, playing, directed, mug } = useStage();
  const last = useRef(-1);
  const left = useRef<number[]>([]);
  const cupSide = useRef(mug.side);
  cupSide.current = mug.side;

  useEffect(() => {
    if (!frame || !playing || directed) return;

    let timer: number;
    const type = () => {
      restJeff(frame);
      delete frame.dataset.jeff;
      timer = window.setTimeout(think, between(TYPING));
    };
    const think = () => {
      if (jeffBreaks.held) {
        timer = window.setTimeout(think, between(TYPING));
        return;
      }
      // He goes through all of them in some order before any comes round
      // again, and never takes the one he took last.
      if (!left.current.length) {
        left.current = BREAKS.map((_, i) => i).filter(
          (i) => i !== last.current,
        );
      }
      const pick = Math.floor(Math.random() * left.current.length);
      [last.current] = left.current.splice(pick, 1);
      frame.dataset.jeff = "break";
      poseJeff(frame, {
        tilt: 0,
        lift: 0,
        ...BREAKS[last.current](cupSide.current === "right" ? 1 : -1),
        typing: false,
      });
      const long = between(BREAK);
      jeffBreaks.over = performance.now() + long;
      timer = window.setTimeout(() => {
        // A timer can run late: it is over when he is back, not before.
        jeffBreaks.over = performance.now();
        type();
      }, long);
    };
    type();

    return () => {
      window.clearTimeout(timer);
      // Cut short, a break is over now.
      jeffBreaks.over = Math.min(jeffBreaks.over, performance.now());
      restJeff(frame);
      delete frame.dataset.jeff;
    };
  }, [frame, playing, directed]);

  return null;
}
