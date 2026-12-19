// How anything other than his own loops moves Jeff: where his eyes go, how
// he holds his head, and whether he is typing. His eyes and his head are each
// given their own numbers to read, so a move restyles those and nothing else.
// The styles turn the numbers into the move; see hero-scene.module.css.

export type JeffPose = {
  /** How far his eyes are from the screen, in stage units. */
  gaze?: { x: number; y: number };
  /** Head tilt in degrees; positive is toward the right of the stage. */
  tilt?: number;
  /** How far his head has lifted, in stage units. */
  lift?: number;
  /** False stops his work: the screen holds the light it had. */
  typing?: boolean;
};

const parts = new WeakMap<SVGSVGElement, (SVGElement | null)[]>();
function partsOf(frame: SVGSVGElement) {
  if (!parts.has(frame))
    parts.set(
      frame,
      ["eyes", "head"].map((part) =>
        frame.querySelector<SVGElement>(`[data-part="${part}"]`),
      ),
    );
  return parts.get(frame)!;
}

// A vignette calls this every frame with a pose that seldom changes, so only
// what is new is written.
function set(part: SVGElement | null, property: string, value: string) {
  if (part && part.style.getPropertyValue(property) !== value)
    part.style.setProperty(property, value);
}

export function poseJeff(frame: SVGSVGElement, pose: JeffPose) {
  const { gaze, tilt, lift, typing } = pose;
  const [eyes, head] = partsOf(frame);
  if (gaze) {
    set(eyes, "--jeff-gaze-x", `${gaze.x}px`);
    set(eyes, "--jeff-gaze-y", `${gaze.y}px`);
  }
  if (tilt !== undefined) set(head, "--jeff-tilt", `${tilt}deg`);
  if (lift !== undefined) set(head, "--jeff-lift", `${-lift}px`);
  if (typing !== undefined && typing === "jeffTyping" in frame.dataset) {
    if (typing) delete frame.dataset.jeffTyping;
    else frame.dataset.jeffTyping = "paused";
  }
}

/** Where in his round of blinks his eyes are shut, as parts of the round. */
const SHUT = [
  [0.21, 0.245],
  [0.57, 0.635],
];
/** And where he has just blinked twice, with the longest wait ahead. */
const BLINKED = 0.64;

/**
 * Puts him just past his double blink, so that his eyes stay open for the
 * next six seconds: for a scene in which he looks at someone. It leaves a
 * blink he is in the middle of alone, and answers whether it is done.
 */
export function holdBlinks(frame: SVGSVGElement) {
  const [eyes] = partsOf(frame);
  const blink = eyes
    ?.getAnimations()
    .find((animation) => animation instanceof CSSAnimation);
  const { progress, duration } = blink?.effect?.getComputedTiming() ?? {};
  if (!blink || progress == null || typeof duration !== "number") return true;
  if (SHUT.some(([from, to]) => progress >= from && progress <= to))
    return false;
  blink.currentTime = BLINKED * duration;
  return true;
}

/** Back to work, with nothing left behind. */
export function restJeff(frame: SVGSVGElement) {
  partsOf(frame).forEach((part) => part?.removeAttribute("style"));
  delete frame.dataset.jeffTyping;
}
