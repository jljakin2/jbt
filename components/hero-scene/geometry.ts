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
 * The wall is a soft dome behind the room, two round swells side by side,
 * flat on the desk's top line. Each is all wall out to `solid` of its radius
 * and fades to the page from there to its rim.
 */
export const DOME = {
  swells: [
    { cx: 128, cy: 144, r: 350 },
    { cx: 345, cy: 136, r: 344 },
  ],
  solid: 0.66,
  left: -224,
  right: 691,
  top: -208,
} as const;

/**
 * Where people come and go, as distances out past the box at each end. The
 * wall is all there, from the desk up to the tallest head, as far out as
 * `sight`. Whoever walks there goes into it: all there at `from` and gone
 * `fade` further out, about a stride, just where the wall itself begins to
 * thin. Nobody is drawn past `sight`, and the wall laid over them runs on to
 * `reach`, so no edge of theirs lies under its own.
 */
export const ENDS = { from: 0, fade: 38, sight: 40, reach: 44 } as const;

export type Side = "left" | "right";
