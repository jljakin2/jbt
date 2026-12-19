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
import { ENDS, STAGE, WINGS, type Side } from "./geometry";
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
  // moves are off. The director never starts one until he is back from a
  // break, so there is nothing of his own left to finish. When it lets go he
  // is put back exactly as he was.
  useEffect(() => {
    if (!frame || !directed) return;
    frame.dataset.jeff = "directed";
    return () => {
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
      <StageContext.Provider value={stage}>
        <g className={styles.fit}>{children}</g>
      </StageContext.Provider>
    </svg>
  );
}

const BEHIND_DESK_ID = "hero-stage-behind-desk";

const IN_SIGHT_ID = "hero-stage-in-sight";
const ENDS_ID = "hero-stage-ends";
const WALL = { stopColor: "var(--hero-wall)" };
/** How far into the fade, and how much of the wall is laid over it there. */
const WALL_OVER = Array.from({ length: 7 }, (_, i) => {
  const at = i / 6;
  return [at, at * at * (3 - 2 * at)] as const;
});
const SIGHT = {
  x: -ENDS.sight,
  y: -STAGE.height,
  width: STAGE.width + 2 * ENDS.sight,
};
/**
 * How low the wall is laid a second time, in front of everything: clear of
 * the desk's top, so its edge lies on the wall alone.
 */
const FRONT_TO = STAGE.deskTop - 6;
/** The tallest anyone walking in stands, with room to spare. */
const HEAD_ROOM = 40;

// Where actors are drawn at all: no further out than the wall covers them,
// and for anyone behind the desk, no lower than its top edge. In front of
// the desk the wall stops short of its top, and below there nothing is
// drawn past the box.
export function StageWings() {
  return (
    <defs>
      <clipPath id={IN_SIGHT_ID}>
        <rect {...SIGHT} height={STAGE.height + FRONT_TO} />
        <rect y={FRONT_TO} width={STAGE.width} height={STAGE.height} />
      </clipPath>
      <clipPath id={BEHIND_DESK_ID}>
        <rect {...SIGHT} height={STAGE.height + STAGE.deskTop + 1} />
      </clipPath>
    </defs>
  );
}

// The wall, laid back over whoever is walking out through it at each end.
// It is two still rectangles in front of everyone behind the desk and
// behind the desk itself, which they leave as it is, and nothing that moves
// is masked. They are no taller than the wall is all there, which is the
// height of the box. Paint that is partly clear comes out a level off what
// it lies on, so they are there only while a vignette is on. The rectangle
// before them is not seen and is always there, so the sheet they are drawn
// on is the same size with them as without.
//
// They are laid a second time in front of everything, for
// an arm and a cup held in front of the desk, which would otherwise come
// through the wall sharp while the rest of her was still faint.
export function StageEnds({ front }: { front?: boolean }) {
  const { directed } = useStage();
  const band = { y: 0, height: front ? FRONT_TO : STAGE.deskTop };
  const id = front ? `${ENDS_ID}-front` : ENDS_ID;
  return (
    <g data-layer={front ? "ends-front" : "ends"}>
      <rect
        {...band}
        x={-ENDS.reach}
        width={STAGE.width + 2 * ENDS.reach}
        fill="transparent"
      />
      {directed &&
        (["left", "right"] as const).map((side) => {
          const left = side === "left";
          const width = ENDS.reach - ENDS.from;
          return (
            <g key={side}>
              <linearGradient
                id={`${id}-${side}`}
                x1={left ? 1 : 0}
                x2={left ? 0 : 1}
              >
                {WALL_OVER.map(([at, opacity]) => (
                  <stop
                    key={at}
                    offset={(at * ENDS.fade) / width}
                    style={WALL}
                    stopOpacity={opacity}
                  />
                ))}
              </linearGradient>
              <rect
                {...band}
                x={left ? -ENDS.reach : STAGE.width + ENDS.from}
                width={width}
                fill={`url(#${id}-${side})`}
              />
            </g>
          );
        })}
    </g>
  );
}

// Whoever walks behind Jeff is drawn on one sheet with his shirt, and the
// browser sizes a sheet to what is on it: with someone out past the room it
// grew, and everything on it was drawn again a pixel's fraction out. This
// rectangle is not seen. It is as wide as anyone is ever seen, so the sheet
// never changes size.
export function BackstageReach() {
  return (
    <rect
      {...SIGHT}
      y={-HEAD_ROOM}
      height={STAGE.height + HEAD_ROOM}
      fill="transparent"
    />
  );
}

// The browser draws the stage in sheets, split wherever something on it
// animates, and a sheet that changes size or gains a neighbour is drawn
// again a pixel's fraction out: its edges shift. This rectangle is not seen.
// It reaches as far out as anyone in front of the desk ever does, so what
// is drawn there stays the same size while an arm moves across it; and it
// is a sheet of its own, so the laptop and his forearms below it are drawn
// the same with someone in front of the desk as with nobody.
export function DownstageReach() {
  return (
    <rect
      className={styles.ownSheet}
      x={WINGS.left.from - 40}
      y={-40}
      width={WINGS.right.to - WINGS.left.from + 80}
      height={STAGE.height + 40}
      opacity="0"
    />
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
