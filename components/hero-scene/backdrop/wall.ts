import { PAINTED, STAGE } from "../geometry";

// The wall behind everyone: a plain rounded rectangle that runs past the
// frame at both sides and the top, and down to the desk. Its colour comes
// in over the wide `blend` inside its edge, so the room has no edge to
// find and seems to come out of the page. Anyone who walks out to that
// edge is faded by the stage over the last `fade` of it.
export const WALL = {
  x: -PAINTED,
  y: -40,
  width: STAGE.width + 2 * PAINTED,
  fade: 17,
  /** How round its corners are. The bottom two meet the desk at its ends. */
  corner: { top: 40, bottom: 64 },
  blend: 72,
  /** How round the inside of its blend is at the bottom. */
  blendCorner: 122,
} as const;
