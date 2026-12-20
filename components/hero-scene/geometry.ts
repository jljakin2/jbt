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

// Off-stage space either side of the picture. Nobody is drawn further out
// than `ENDS.sight`, so an actor parked here is out of sight until it walks
// on.
export const WINGS = {
  left: { from: -160, to: 0 },
  right: { from: STAGE.width, to: STAGE.width + 160 },
} as const;

// The mug where it stands on the left of the desk, its handle on the outside,
// away from Jeff. The right of the stage is the left mirrored about the
// middle, so a scene blocked for the left plays on the right as well.
export const MUG = {
  /** Middle of the cup's body. */
  cx: 83,
  /** Rim of the tallest cup. */
  top: 250,
  /**
   * Where a hand closes on the handle: on its outer bar, so the loop still
   * shows above, below and inside the fist.
   */
  handle: { x: 48, y: 269.75 },
} as const;

export const MIRROR_X = STAGE.width;

/**
 * The wall behind the room. It is all there as far as `out` past the box at
 * each side and up to `top`, and from there dies away into the page over
 * `fade`.
 */
export const WALL = { out: 60, top: -42, fade: 76 } as const;

/**
 * Where people come and go, as distances out past the box at each end.
 * Whoever walks there is all there until `from`, which is nearly where the
 * wall that runs out past the box starts to die away, and gone `fade`
 * further out. So they leave at the edge of the room, and the band is
 * narrow enough that nobody is half there for more than a few frames. On a
 * phone it is off the screen. Nobody is drawn past `sight`.
 */
export const ENDS = { from: 54, fade: 16, sight: 72 } as const;

export type Side = "left" | "right";
