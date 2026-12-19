"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { WALL } from "./backdrop/wall";
import { WallField } from "./backdrop/wall-field";
import { STAGE, type Side } from "./geometry";
import styles from "./hero-scene.module.css";
import { poseJeff, restJeff, type JeffPose } from "./jeff";

type StageProps = {
  label: string;
  children: React.ReactNode;
};

/** The mug is a prop of the stage: actors can take it and put it back. */
type MugState = {
  side: Side;
  onDesk: boolean;
  /** Which of the cups it is. */
  design: number;
  /** A fresh cup steams, then cools and empties; any other is finished. */
  fresh: boolean;
};

type StageState = {
  /** The frame once mounted, for reaching the parts of the base artwork. */
  frame: SVGSVGElement | null;
  /** True only while the scene may move. */
  playing: boolean;
  /** True once the visitor is known to have asked for reduced motion. */
  reducedMotion: boolean;
  mug: MugState;
  setMug: (change: Partial<MugState>) => void;
  /** True while a vignette is on: Jeff takes no breaks of his own. */
  directed: boolean;
  setDirected: (directed: boolean) => void;
  /**
   * For a vignette to move Jeff while it is on: his gaze, his head and
   * whether he types. He goes back to work by himself when it ends.
   */
  directJeff: (pose: JeffPose) => void;
};

const StageContext = createContext<StageState | null>(null);

export function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("useStage must be used inside <Stage>");
  return stage;
}

// Renders the frame and decides when the scene may move: only once hydrated,
// while the tab is visible and the frame is on screen, and never for someone
// who asked for reduced motion.
export function Stage({ label, children }: StageProps) {
  const [frame, setFrame] = useState<SVGSVGElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mug, setMugState] = useState<MugState>({
    side: "left",
    onDesk: true,
    design: 0,
    fresh: false,
  });
  const [directed, setDirected] = useState(false);
  const directJeff = useCallback(
    (pose: JeffPose) => {
      if (frame) poseJeff(frame, pose);
    },
    [frame],
  );
  const setMug = useCallback(
    (change: Partial<MugState>) => setMugState((m) => ({ ...m, ...change })),
    [],
  );

  useEffect(() => {
    if (!frame) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    const sync = () => {
      const mayMove = onScreen && !document.hidden && !still.matches;
      frame.dataset.stage = mayMove ? "playing" : "paused";
      setPlaying(mayMove);
      setReducedMotion(still.matches);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(frame);
    document.addEventListener("visibilitychange", sync);
    still.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      still.removeEventListener("change", sync);
      delete frame.dataset.stage;
    };
  }, [frame]);

  // While a vignette has Jeff it moves him frame by frame, so his own eased
  // moves are off, but not before he has eased back from a break it may have
  // caught him in. When it lets go he is put back exactly as he was.
  useEffect(() => {
    if (!frame || !directed) return;
    const handOver = window.setTimeout(() => {
      frame.dataset.jeff = "directed";
    }, HAND_OVER);
    return () => {
      window.clearTimeout(handOver);
      restJeff(frame);
      delete frame.dataset.jeff;
    };
  }, [frame, directed]);

  const stage = useMemo(
    () => ({
      frame,
      playing,
      reducedMotion,
      mug,
      setMug,
      directed,
      setDirected,
      directJeff,
    }),
    [frame, playing, reducedMotion, mug, setMug, directed, directJeff],
  );

  return (
    <svg
      ref={setFrame}
      className={styles.stage}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      fill="none"
      role="img"
      aria-label={label}
    >
      <StageContext.Provider value={stage}>{children}</StageContext.Provider>
    </svg>
  );
}

/** Milliseconds: as long as his head takes to come back from a break. */
const HAND_OVER = 650;

const IN_SIGHT_ID = "hero-stage-in-sight";
const BEHIND_DESK_ID = "hero-stage-behind-desk";
const FADE_ID = "hero-stage-fade";
const SOLID = "data-stage-solid";

const SIGHT = { x: WALL.x, y: WALL.y, width: WALL.width };
/** The fade's own box runs this far past the wall, and is empty out there. */
const PAST = 8;
const FADE = {
  x: WALL.x - PAST,
  y: WALL.y - PAST,
  width: WALL.width + 2 * PAST,
  height: STAGE.height - WALL.y + 2 * PAST,
};

// Where actors are drawn, and how much of them. Anyone behind the desk
// stops at its top edge. Everyone is as much there as the wall is at the
// same place, so they walk in out of the fade the room comes out of, and
// are gone where it is gone.
//
// The wall's edge falls part way across a pixel. With the fade and the cut
// on one group, that pixel's column came out unfaded on some frames. So the
// cut sits inside the fade, and the fade's box runs on past the edge.
export function StageWings() {
  return (
    <defs>
      <clipPath id={IN_SIGHT_ID}>
        <rect {...SIGHT} height={STAGE.height - SIGHT.y} />
      </clipPath>
      <clipPath id={BEHIND_DESK_ID}>
        <rect {...SIGHT} height={STAGE.deskTop + 1 - SIGHT.y} />
      </clipPath>
      <mask id={FADE_ID} maskUnits="userSpaceOnUse" {...FADE}>
        <rect {...FADE} fill="black" />
        <WallField
          id={FADE_ID}
          paint="white"
          ground="black"
          bottom={STAGE.height}
        />
        <rect
          {...{ [SOLID]: true }}
          x={WALL.x}
          y={WALL.y}
          width={WALL.width}
          height={STAGE.height - WALL.y}
          fill="white"
          opacity="0"
        />
      </mask>
    </defs>
  );
}

/**
 * Holds whoever is on the stage clear of the room's fade, from 0, not at
 * all, to 1, wholly: for someone who has walked in and stands by its edge.
 */
export function holdSolid(frame: SVGSVGElement, amount: number) {
  frame.querySelector(`[${SOLID}]`)?.setAttribute("opacity", `${amount}`);
}

type SlotProps = {
  layer: "backstage" | "midstage" | "downstage";
  children: React.ReactNode;
};

// Puts an actor's part into one of the stage's layers. Anything behind the
// desk ends inside it, so nothing shows underneath. The frame's label
// already describes the picture, so actors stay out of it.
export function Slot({ layer, children }: SlotProps) {
  const { frame } = useStage();
  const target = frame?.querySelector(`[data-layer="${layer}"]`);
  if (!target) return null;
  return createPortal(
    <g aria-hidden="true" mask={`url(#${FADE_ID})`}>
      <g
        clipPath={`url(#${layer === "downstage" ? IN_SIGHT_ID : BEHIND_DESK_ID})`}
      >
        {children}
      </g>
    </g>,
    target,
  );
}
