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
      <PageOverWallEdge />
      {/* Beside the desk's two ends, where someone cut off at the desk's
          top edge would otherwise leave a hairline. */}
      <path
        d={`M${COVER.left} ${STAGE.deskTop}H${DESK.from}v3H${COVER.left}ZM${DESK.to} ${STAGE.deskTop}H${COVER.right}v3H${DESK.to}Z`}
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
const PAGE = { stopColor: "hsl(var(--background))" };
const IN_SIGHT_ID = "hero-stage-in-sight";
const BEHIND_DESK_ID = "hero-stage-behind-desk";

/**
 * How the page comes in over the wall's edge: how far into the fade, and
 * how much of the page is there. It eases in and out, so the edge has no
 * line at either end.
 */
const FADE = [
  [0, 1],
  [0.2, 0.9],
  [0.4, 0.65],
  [0.6, 0.35],
  [0.8, 0.1],
  [1, 0],
] as const;
/** The page laid over the wall's edge, a little past it on every side. */
const COVER = {
  left: WALL.x - 4,
  right: WALL.x + WALL.width + 4,
  top: WALL.y - 4,
  bottom: STAGE.deskTop + 1,
};
/** Where the wall is all there: inside its fade. */
const CLEAR = {
  left: WALL.x + WALL.fade,
  right: WALL.x + WALL.width - WALL.fade,
  top: WALL.y + WALL.fade,
};
/** The wall's sides run between its top corners and its bottom ones. */
const SIDES = {
  top: CLEAR.top + WALL.corner.top,
  bottom: STAGE.deskTop - WALL.corner.bottom,
};
/** Its four round corners: the middle of each, and the piece it fills. */
const CORNERS = [
  { r: WALL.corner.top, cx: CLEAR.left + WALL.corner.top, left: true },
  { r: WALL.corner.top, cx: CLEAR.right - WALL.corner.top, left: false },
  { r: WALL.corner.bottom, cx: CLEAR.left + WALL.corner.bottom, left: true },
  { r: WALL.corner.bottom, cx: CLEAR.right - WALL.corner.bottom, left: false },
].map((corner, index) => {
  const top = index < 2;
  return {
    ...corner,
    id: `${FADE_ID}-corner-${index}`,
    cy: top ? SIDES.top : SIDES.bottom,
    x: corner.left ? COVER.left : corner.cx,
    y: top ? COVER.top : SIDES.bottom,
    width: corner.left ? corner.cx - COVER.left : COVER.right - corner.cx,
    height: top ? SIDES.top - COVER.top : COVER.bottom - SIDES.bottom,
  };
});

// The page, laid back over the room and everyone in it round the wall's
// edge, so the picture and the people walking into it fade away together.
// The wall is a rounded rectangle whose bottom corners come down onto the
// desk at its ends, so someone walking past an end fades out above the
// desk and is not cut off along its top. It stops at the desk, which keeps
// its edges.
function PageOverWallEdge() {
  return (
    <>
      <linearGradient
        id={`${FADE_ID}-across`}
        gradientUnits="userSpaceOnUse"
        x1={WALL.x}
        x2={WALL.x + WALL.width}
      >
        {FADE.map(([at, opacity]) => (
          <stop
            key={at}
            offset={(at * WALL.fade) / WALL.width}
            style={PAGE}
            stopOpacity={opacity}
          />
        ))}
        {[...FADE].reverse().map(([at, opacity]) => (
          <stop
            key={-at}
            offset={1 - (at * WALL.fade) / WALL.width}
            style={PAGE}
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>
      <linearGradient
        id={`${FADE_ID}-down`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={WALL.y}
        y2={CLEAR.top}
      >
        {FADE.map(([at, opacity]) => (
          <stop key={at} offset={at} style={PAGE} stopOpacity={opacity} />
        ))}
      </linearGradient>
      {CORNERS.map(({ id, cx, cy, r }) => (
        <radialGradient
          key={id}
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={cx}
          cy={cy}
          r={r + WALL.fade}
        >
          {[...FADE].reverse().map(([at, opacity]) => (
            <stop
              key={at}
              offset={1 - (at * WALL.fade) / (r + WALL.fade)}
              style={PAGE}
              stopOpacity={opacity}
            />
          ))}
        </radialGradient>
      ))}
      {/* The pieces meet edge to edge, so their edges are left crisp: a
          softened edge would let a line of the wall through between them. */}
      <g shapeRendering="crispEdges">
        <rect
          x={CORNERS[0].cx}
          y={COVER.top}
          width={CORNERS[1].cx - CORNERS[0].cx}
          height={SIDES.top - COVER.top}
          fill={`url(#${FADE_ID}-down)`}
        />
        <rect
          x={COVER.left}
          y={SIDES.top}
          width={COVER.right - COVER.left}
          height={SIDES.bottom - SIDES.top}
          fill={`url(#${FADE_ID}-across)`}
        />
        {CORNERS.map(({ id, x, y, width, height }) => (
          <rect
            key={id}
            x={x}
            y={y}
            width={width}
            height={height}
            fill={`url(#${id})`}
          />
        ))}
      </g>
    </>
  );
}

/** As far out as an actor is drawn: as far as the wall goes. */
const SIGHT = WALL;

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
