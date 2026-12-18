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

// The mug where it stands on the left of the desk, its handle on the outside,
// away from Jeff. The right of the stage is the left mirrored about the
// middle, so a scene blocked for the left plays on the right as well.
export const MUG = {
  /** Middle of the cup's body. */
  cx: 75,
  /** Rim of the tallest cup. */
  top: 239.6,
  /**
   * Where a hand closes on the handle: on its outer bar, so the loop still
   * shows above, below and inside the fist.
   */
  handle: { x: 40, y: 269.75 },
} as const;

export const MIRROR_X = STAGE.width;

/**
 * Width of the soft edge actors pass through at either side of the frame,
 * and what it draws in to once someone has stopped near the edge, so that
 * all of them shows.
 */
export const EDGE_FADE = 26;
export const EDGE_FADE_SETTLED = 8;

export type Side = "left" | "right";
