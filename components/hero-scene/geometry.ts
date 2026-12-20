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
 * The room is one uneven shape that holds the whole picture, with room to
 * spare at the top and sides, and its foot is the foot of the desk. It is
 * the edge of everything, and that edge is soft: the wall blends into the
 * page there, and whoever walks on or off blends in and out with it.
 */
export const ROOM = {
  outline:
    "M-50 317C-120 317-124 226-94 166C-72 126-102 70-64 20C-26-30 60-62 150-52C230-44 282-70 370-56C460-44 542-20 582 50C614 108 582 160 600 220C616 276 592 317 522 317Z",
  /** The box that holds it and its soft edge, with a little to spare. */
  box: { x: -170, y: -110, width: 830, height: 470 },
  /** How far its edge is blurred into the page, and the filter that does it. */
  blur: 12,
  soft: "hero-room-soft",
} as const;

/** Jeff's desk: where its top ends at each side, and the foot of its front. */
export const DESK = { left: 6, right: 461, bottom: 317 } as const;

/**
 * How far out past the box anyone is ever seen: as far as the room goes at
 * the height people are.
 */
export const ENDS = { sight: 136 } as const;

export type Side = "left" | "right";
