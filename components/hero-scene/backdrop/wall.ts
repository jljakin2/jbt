import { PAINTED, STAGE } from "../geometry";

// The wall behind everyone: a plain rectangle that runs past the frame at
// both sides and the top, and down to the desk. It has no edge to find: its
// colour comes in over `blend` from its sides and its top, and is all there
// by the time it reaches the shelves and the window. Past the desk's ends
// it is gone before it gets down to the desk, so nothing stops along the
// desk's top out there.
//
// Whoever walks through the room is faded by the same numbers, so nobody is
// more there than the wall behind them.
export const WALL = {
  x: -PAINTED,
  y: -40,
  width: STAGE.width + 2 * PAINTED,
  blend: 45,
  /**
   * Beside each end of the desk: how far short of the frame the desk stops,
   * how far in from there the wall is whole again at the desk's height, and
   * how far above the desk it is whole whatever is beside it.
   */
  foot: { inset: 2, across: 24, up: 40 },
} as const;

/** How much of the wall there is, from its edge to the inside of its blend. */
export const WALL_BLEND = Array.from({ length: 9 }, (_, i) => {
  const at = i / 8;
  return [at, at * at * (3 - 2 * at)] as const;
});
