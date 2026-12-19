import { PAINTED, STAGE } from "../geometry";

// The wall behind everyone: a plain rounded rectangle that runs past the
// frame at both sides and the top, and down to the desk. The stage fades
// its edge into the page over the last `fade` of it, so the wall has all
// gone by the time it ends.
export const WALL = {
  x: -PAINTED,
  y: -40,
  width: STAGE.width + 2 * PAINTED,
  fade: 17,
  /** How round its corners are. The bottom two meet the desk at its ends. */
  corner: { top: 40, bottom: 64 },
} as const;
