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
  /** The scene someone has asked for by clicking, until it is put on. */
  called: string | null;
  /** Asks for a scene by its id, or with null takes the asking back. */
  call: (id: string | null) => void;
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
    onDesk: false,
    design: 0,
    fresh: false,
  });
  const [directed, setDirected] = useState(false);
  const [called, call] = useState<string | null>(null);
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

  // The frame is drawn under the rest of the page, so the page's own boxes
  // take every click meant for it. A click that lands on nothing of the
  // page's that can be clicked is handed on to whatever in the picture
  // answers one, marked `data-click`, and the pointer shows a hand over it.
  useEffect(() => {
    if (!frame) return;
    const answers = (x: number, y: number) =>
      document
        .elementsFromPoint(x, y)
        .find((el) => frame.contains(el) && el.closest("[data-click]"));
    const taken = (target: EventTarget | null) =>
      target instanceof Element &&
      (frame.contains(target) ||
        target.closest("a, button, input, select, textarea, label, summary"));

    const onClick = (event: MouseEvent) => {
      if (taken(event.target)) return;
      answers(event.clientX, event.clientY)?.dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      );
    };
    let pending = 0;
    const onMove = (event: PointerEvent) => {
      if (pending || event.pointerType !== "mouse") return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        const over =
          !taken(event.target) && answers(event.clientX, event.clientY);
        document.documentElement.style.cursor = over ? "pointer" : "";
      });
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(pending);
      document.documentElement.style.cursor = "";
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
      called,
      call,
    }),
    [frame, playing, reducedMotion, mug, setMug, directed, directJeff, called],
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

const BEHIND_DESK_ID = "hero-stage-behind-desk";

const IN_SIGHT_ID = "hero-stage-in-sight";
const ENDS_ID = "hero-stage-ends";
/** How far into the wall, and how much of whoever is there still shows. */
const SHOWN = Array.from({ length: 7 }, (_, i) => {
  const at = i / 6;
  return [at, 1 - at * at * (3 - 2 * at)] as const;
});
const SIGHT = {
  x: -ENDS.sight,
  y: -STAGE.height,
  width: STAGE.width + 2 * ENDS.sight,
};

/** The tallest anyone walking in stands, with room to spare. */
const HEAD_ROOM = 40;

// Where actors are drawn at all, and how much of them. Nobody is drawn
// further out than `ENDS.sight`, and anyone behind the desk no lower than
// its top edge. Past the box at each end they go into the wall: the mask
// thins whoever is there, all of them alike, in front of the desk and
// behind it. It lies on the people and on nothing else, so the wall and
// the desk are the same with someone passing as with nobody.
export function StageWings() {
  return (
    <defs>
      <clipPath id={IN_SIGHT_ID}>
        <rect {...SIGHT} height={2 * STAGE.height} />
      </clipPath>
      <clipPath id={BEHIND_DESK_ID}>
        <rect {...SIGHT} height={STAGE.height + STAGE.deskTop + 1} />
      </clipPath>
      <linearGradient
        id={`${ENDS_ID}-fade`}
        gradientUnits="userSpaceOnUse"
        x1={-ENDS.from}
        x2={-ENDS.from - ENDS.fade}
      >
        {SHOWN.map(([at, opacity]) => (
          <stop key={at} offset={at} stopColor="white" stopOpacity={opacity} />
        ))}
      </linearGradient>
      <mask
        id={ENDS_ID}
        maskUnits="userSpaceOnUse"
        {...SIGHT}
        height={2 * STAGE.height}
        style={{ maskType: "alpha" }}
      >
        <rect
          x={-ENDS.sight}
          y={SIGHT.y}
          width={ENDS.sight + 1}
          height={2 * STAGE.height}
          fill={`url(#${ENDS_ID}-fade)`}
        />
        <rect
          x={-ENDS.sight}
          y={SIGHT.y}
          width={ENDS.sight + 1}
          height={2 * STAGE.height}
          fill={`url(#${ENDS_ID}-fade)`}
          transform={`translate(${STAGE.width}) scale(-1 1)`}
        />
        <rect
          y={SIGHT.y}
          width={STAGE.width}
          height={2 * STAGE.height}
          fill="white"
        />
      </mask>
    </defs>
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
      mask={`url(#${ENDS_ID})`}
    >
      {children}
    </g>,
    target,
  );
}
