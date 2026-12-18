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

// Off-stage space either side of the frame, out past the soft edge, so an
// actor parked here is out of sight until it walks on.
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
  top: 250,
  /**
   * Where a hand closes on the handle: on its outer bar, so the loop still
   * shows above, below and inside the fist.
   */
  handle: { x: 40, y: 269.75 },
} as const;

export const MIRROR_X = STAGE.width;

/**
 * How far the wall's paint runs past the frame at its widest. Actors are
 * seen only against the paint, so nobody shows further out than this.
 */
export const PAINTED = 41;
/** The id of that paint's outline, which the room draws once. */
export const WALL_EDGE_ID = "hero-wall-edge";

export type Side = "left" | "right";
