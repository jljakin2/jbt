// How anything other than his own loops moves Jeff. It is all written on the
// frame: where his eyes go, how he holds his head, and whether he is typing.
// The styles read it from there, so nothing here touches his artwork.

export type JeffPose = {
  /** How far his eyes are from the screen, in stage units. */
  gaze?: { x: number; y: number };
  /** Head tilt in degrees; positive is toward the right of the stage. */
  tilt?: number;
  /** How far his head has lifted, in stage units. */
  lift?: number;
  /** False stops his hands and holds his eyes off the line he was on. */
  typing?: boolean;
};

export function poseJeff(frame: SVGSVGElement, pose: JeffPose) {
  const { gaze, tilt, lift, typing } = pose;
  if (gaze) {
    frame.style.setProperty("--jeff-gaze-x", `${gaze.x}px`);
    frame.style.setProperty("--jeff-gaze-y", `${gaze.y}px`);
  }
  if (tilt !== undefined) frame.style.setProperty("--jeff-tilt", `${tilt}deg`);
  if (lift !== undefined) frame.style.setProperty("--jeff-lift", `${-lift}px`);
  if (typing !== undefined) {
    if (typing) delete frame.dataset.jeffTyping;
    else frame.dataset.jeffTyping = "paused";
  }
}

/** Back to work, with nothing left on the frame. */
export function restJeff(frame: SVGSVGElement) {
  ["--jeff-gaze-x", "--jeff-gaze-y", "--jeff-tilt", "--jeff-lift"].forEach(
    (property) => frame.style.removeProperty(property),
  );
  delete frame.dataset.jeffTyping;
  if (!frame.getAttribute("style")) frame.removeAttribute("style");
}
