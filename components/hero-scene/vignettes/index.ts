import type { ComponentType } from "react";

/** What a vignette draws. It calls `onEnd` when it is over. */
export type Scene = ComponentType<{ onEnd: () => void }>;

/** A short scene the director can put on, fetched when its turn comes. */
export type Vignette = {
  id: string;
  load: () => Promise<Scene>;
  /** Plays once for each time the page is loaded, and never comes round again. */
  once?: boolean;
};

/** Whose turn it is after `played` scenes: each in order, then the ones that repeat. */
export function nextUp(vignettes: Vignette[], played: number) {
  if (played < vignettes.length) return vignettes[played];
  const again = vignettes.filter((vignette) => !vignette.once);
  const round = again.length > 0 ? again : vignettes;
  return round[(played - vignettes.length) % round.length];
}

export const VIGNETTES: Vignette[] = [
  {
    id: "coffee-swap",
    once: true,
    load: () =>
      import("./coffee-swap/coffee-swap").then((module) => module.CoffeeSwap),
  },
  {
    id: "kids-run",
    load: () => import("./kids-run/kids-run").then((module) => module.KidsRun),
  },
];
