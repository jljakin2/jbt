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

// A vignette calls this every frame with a pose that seldom changes, and each
// write restyles the whole picture, so only what is new is written.
function set(frame: SVGSVGElement, property: string, value: string) {
  if (frame.style.getPropertyValue(property) !== value)
    frame.style.setProperty(property, value);
}

export function poseJeff(frame: SVGSVGElement, pose: JeffPose) {
  const { gaze, tilt, lift, typing } = pose;
  if (gaze) {
    set(frame, "--jeff-gaze-x", `${gaze.x}px`);
    set(frame, "--jeff-gaze-y", `${gaze.y}px`);
  }
  if (tilt !== undefined) set(frame, "--jeff-tilt", `${tilt}deg`);
  if (lift !== undefined) set(frame, "--jeff-lift", `${-lift}px`);
  if (typing !== undefined && typing === "jeffTyping" in frame.dataset) {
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
