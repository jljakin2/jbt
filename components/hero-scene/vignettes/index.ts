import type { ComponentType } from "react";

/** What a vignette draws. It calls `onEnd` when it is over. */
export type Scene = ComponentType<{ onEnd: () => void }>;

/** A short scene the director can put on, fetched when its turn comes. */
export type Vignette = {
  id: string;
  load: () => Promise<Scene>;
};

export const VIGNETTES: Vignette[] = [
  {
    id: "coffee-swap",
    load: () =>
      import("./coffee-swap/coffee-swap").then((module) => module.CoffeeSwap),
  },
  {
    id: "kids-run",
    load: () => import("./kids-run/kids-run").then((module) => module.KidsRun),
  },
];
