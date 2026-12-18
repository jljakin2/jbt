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
import { WALL_SHAPE } from "./backdrop/wall-shape";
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
      {/* The page, laid back over the room and everyone in it where the
          wall's shape runs out, so the picture and the people walking into
          it fade away together. It stops at the desk, which keeps its
          edges. It is one still picture, so it costs a scene nothing. */}
      <mask
        id={FADE_ID}
        maskUnits="userSpaceOnUse"
        x={WALL_SHAPE.x}
        y={WALL_SHAPE.y}
        width={WALL_SHAPE.width}
        height={STAGE.deskTop + 1 - WALL_SHAPE.y}
      >
        <image
          href={WALL_SHAPE.href}
          x={WALL_SHAPE.x}
          y={WALL_SHAPE.y}
          width={WALL_SHAPE.width}
          height={WALL_SHAPE.height}
          preserveAspectRatio="none"
        />
        {/* Where she stands at either end of the desk the wall runs a
            little further out, so her elbow is on it and not in its edge. */}
        {[ELBOW_ROOM.x, STAGE.width - ELBOW_ROOM.x].map((cx) => (
          <ellipse
            key={cx}
            cx={cx}
            cy={ELBOW_ROOM.y}
            rx={ELBOW_ROOM.rx}
            ry={ELBOW_ROOM.ry}
            fill={`url(#${ROOM_ID})`}
          />
        ))}
      </mask>
      <radialGradient id={ROOM_ID}>
        <stop offset="0.68" stopColor="black" />
        <stop offset="0.79" stopColor="black" stopOpacity="0.74" />
        <stop offset="0.92" stopColor="black" stopOpacity="0.16" />
        <stop offset="1" stopColor="black" stopOpacity="0" />
      </radialGradient>
      {[DESK.to + CORNER.out, DESK.from - CORNER.out].map((cx) => (
        <radialGradient
          key={cx}
          id={`${CORNER_ID}-${cx}`}
          gradientUnits="userSpaceOnUse"
          cx={cx}
          cy={STAGE.deskTop + CORNER.below}
          r={CORNER.r}
        >
          <stop offset="0.5" style={PAGE} />
          <stop offset="0.66" style={PAGE} stopOpacity="0.74" />
          <stop offset="0.86" style={PAGE} stopOpacity="0.16" />
          <stop offset="1" style={PAGE} stopOpacity="0" />
        </radialGradient>
      ))}
      <rect
        x={WALL_SHAPE.x}
        y={WALL_SHAPE.y}
        width={WALL_SHAPE.width}
        height={STAGE.deskTop + 1 - WALL_SHAPE.y}
        fill="hsl(var(--background))"
        mask={`url(#${FADE_ID})`}
      />
      {/* Round the desk's two ends the page comes up to the desk's top edge,
          so someone walking past an end fades out above it and is not cut
          off along it. */}
      {[DESK.to + CORNER.out, DESK.from - CORNER.out].map((cx) => (
        <rect
          key={cx}
          x={cx - CORNER.r}
          y={STAGE.deskTop + CORNER.below - CORNER.r}
          width={2 * CORNER.r}
          height={CORNER.r - CORNER.below}
          fill={`url(#${CORNER_ID}-${cx})`}
        />
      ))}
      {/* Beside the desk's two ends, where someone cut off at the desk's
          top edge would otherwise leave a hairline. */}
      <path
        d={`M${WALL_SHAPE.x} ${STAGE.deskTop}H${DESK.from}v3H${WALL_SHAPE.x}ZM${DESK.to} ${STAGE.deskTop}H${WALL_SHAPE.x + WALL_SHAPE.width}v3H${DESK.to}Z`}
        fill="hsl(var(--background))"
      />
    </svg>
  );
}

/** Milliseconds: as long as his head takes to come back from a break. */
const HAND_OVER = 650;

/** Where the desk starts and stops: just short of the frame at either end. */
const DESK = { from: 2, to: 464 };
const FADE_ID = "hero-stage-fade";
const ROOM_ID = "hero-stage-elbow-room";
const CORNER_ID = "hero-stage-desk-end";
const PAGE = { stopColor: "hsl(var(--background))" };

/**
 * The page round each end of the desk: solid from a little way out and
 * below the desk's top, and gone by this far from there.
 */
const CORNER = { out: 28, below: 4, r: 42 };
/**
 * Where the wall is let out beside her as she stands at the left of the
 * desk, mirrored for the right. It stays inside the room's furthest paint.
 */
const ELBOW_ROOM = { x: 10, y: 205, rx: 50, ry: 90 };
const IN_SIGHT_ID = "hero-stage-in-sight";
const BEHIND_DESK_ID = "hero-stage-behind-desk";

/** As far out as an actor is drawn: just inside the page laid over them. */
const SIGHT = {
  x: WALL_SHAPE.x + 4,
  y: WALL_SHAPE.y + 4,
  width: WALL_SHAPE.width - 8,
};

// Where actors are drawn at all. Anyone behind the desk stops at its top
// edge. Out past the frame they fade with the room, under the page the
// stage lays over it, and are cut off once they are under all of it.
export function StageWings() {
  return (
    <defs>
      <clipPath id={IN_SIGHT_ID}>
        <rect
          x={SIGHT.x}
          y={SIGHT.y}
          width={SIGHT.width}
          height={STAGE.height - SIGHT.y}
        />
      </clipPath>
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

// Puts an actor's part into one of the stage's layers. Anything behind the
// desk ends inside it, so nothing shows underneath. The frame's label
// already describes the picture, so actors stay out of it.
export function Slot({ layer, children }: SlotProps) {
  const { frame } = useStage();
  const target = frame?.querySelector(`[data-layer="${layer}"]`);
  if (!target) return null;
  return createPortal(
    <g
      aria-hidden="true"
      clipPath={`url(#${layer === "downstage" ? IN_SIGHT_ID : BEHIND_DESK_ID})`}
    >
      {children}
    </g>,
    target,
  );
}
