// The stage is the illustration's own coordinate system. Actors are drawn in
// these units so they sit on the same desk and floor as the rest of the scene.
export const STAGE = {
  width: 467,
  height: 331,
  /** Top edge of the desk: where props and forearms rest. */
  deskTop: 294,
  /** Bottom edge of the desk shadow: the lowest painted line. */
  ground: 321,
} as const;

// Off-stage space either side of the frame. The frame clips at its edges, so
// an actor parked here is out of sight until it walks on.
export const WINGS = {
  left: { from: -160, to: 0 },
  right: { from: STAGE.width, to: STAGE.width + 160 },
} as const;

// The mug as the base artwork draws it, on the right of the desk, and the
// spot it lands on the left. Mirroring about MIRROR_X swaps the two, so a
// scene blocked for one side plays on the other with the handle still
// facing Jeff.
export const MUG = {
  cx: 406.887,
  top: 239.6,
  leftCx: 88,
  /**
   * Where a hand closes on the handle: on its outer bar, so the loop still
   * shows above, below and inside the fist.
   */
  handle: { x: 372, y: 269.75 },
} as const;

export const MIRROR_X = MUG.cx + MUG.leftCx;

/** Width of the soft edge actors pass through at either side of the frame. */
export const EDGE_FADE = 22;

export type Side = "left" | "right";
