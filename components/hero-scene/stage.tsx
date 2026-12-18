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
import { WALL_EDGE } from "./backdrop/backdrop";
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
    side: "right",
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

const WINGS_ID = "hero-stage-wings";
const BEHIND_DESK_ID = "hero-stage-behind-desk";

/** Room for the wall's paint, which runs past the frame on three sides. */
const SIGHT = { x: -60, y: -40, width: STAGE.width + 120 };
/** The desk stops just short of the frame at either end. */
const DESK_END = 2;
/** How far in from the edge of the paint an actor is all there. */
const FEATHER = 13;
/** How many steps they thin out in on the way to it: too fine to see. */
const STEPS = 9;
/** How far in from a desk end someone standing behind it is all there. */
const DESK_FADE = 8;

// Actors are seen where the wall is painted, and thin out with the paint at
// its ragged edge, so they come and go where the picture does. Behind the
// desk they are all there whether the paint reaches or not, fading only at
// the desk's two ends, and the desk's top is the line they stop at. All of
// it is only ever applied to actors, so the base artwork keeps its edges.
export function StageWings() {
  const fade = DESK_FADE / (STAGE.width - 2 * DESK_END);
  return (
    <defs>
      <linearGradient id={`${WINGS_ID}-desk`}>
        <stop offset="0" className={styles.maskShown} stopOpacity="0" />
        <stop offset={fade} className={styles.maskShown} />
        <stop offset={1 - fade} className={styles.maskShown} />
        <stop offset="1" className={styles.maskShown} stopOpacity="0" />
      </linearGradient>
      <mask
        id={WINGS_ID}
        maskUnits="userSpaceOnUse"
        x={SIGHT.x}
        y={SIGHT.y}
        width={SIGHT.width}
        height={STAGE.height - SIGHT.y}
      >
        <path d={WALL_EDGE} className={styles.maskPaint} />
        {/* Each stroke lies half inside the paint and takes an equal share
            of what is left, so the last and narrowest leaves nothing. */}
        {Array.from({ length: STEPS }, (_, step) => (
          <path
            key={step}
            d={WALL_EDGE}
            className={styles.maskFeather}
            strokeWidth={(2 * FEATHER * (STEPS - step)) / STEPS}
            strokeOpacity={1 / (STEPS - step)}
          />
        ))}
        <rect
          x={DESK_END}
          width={STAGE.width - 2 * DESK_END}
          height={STAGE.deskTop + 1}
          fill={`url(#${WINGS_ID}-desk)`}
        />
      </mask>
      <clipPath id={BEHIND_DESK_ID}>
        <rect
          x={SIGHT.x}
          y={SIGHT.y}
          width={SIGHT.width}
          height={STAGE.deskTop + 1 - SIGHT.y}
        />
      </clipPath>
    </defs>
  );
}

type SlotProps = {
  layer: "backstage" | "midstage" | "downstage";
  children: React.ReactNode;
};

// Puts an actor's part into one of the stage's layers, behind the wings.
// Anything behind the desk ends inside it, so nothing shows underneath. The
// frame's label already describes the picture, so actors stay out of it.
export function Slot({ layer, children }: SlotProps) {
  const { frame } = useStage();
  const target = frame?.querySelector(`[data-layer="${layer}"]`);
  if (!target) return null;
  return createPortal(
    <g
      aria-hidden="true"
      mask={`url(#${WINGS_ID})`}
      clipPath={layer === "downstage" ? undefined : `url(#${BEHIND_DESK_ID})`}
    >
      {children}
    </g>,
    target,
  );
}
