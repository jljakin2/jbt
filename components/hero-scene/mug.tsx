"use client";

import { useEffect } from "react";
import { MIRROR_X, MUG, type Side } from "./geometry";
import styles from "./hero-scene.module.css";
import { useStage } from "./stage";

// The cups in the cupboard. Each is drawn around the middle of its body with
// the handle on the left, and they all share that handle, so a hand closes
// on any of them in the same place.
const CUPS = [
  { colour: "var(--hero-mug)", drop: 0, trim: null },
  { colour: "var(--hero-mug-gold)", drop: 9, trim: "band" },
  { colour: "var(--hero-mug-teal)", drop: 0, trim: "stripes" },
  { colour: "var(--hero-mug-stone)", drop: 5, trim: "dot" },
] as const;

export const CUP_COUNT = CUPS.length;

const BODY = { x: -20.107, top: 239.591, width: 40.2136, bottom: 296.363 };

type MugArtProps = {
  design: number;
  /** A full cup, a full one going cold on the desk, or a finished one. */
  state: "full" | "cooling" | "finished";
  onFinished?: () => void;
};

export function MugArt({ design, state, onFinished }: MugArtProps) {
  const { colour, drop, trim } = CUPS[design % CUPS.length];
  const top = BODY.top + drop;
  return (
    <g
      className={
        state === "cooling"
          ? styles.mugCooling
          : state === "full"
            ? styles.mugFull
            : undefined
      }
    >
      <rect
        x="-29.574"
        y="258.524"
        width="10.662"
        height="22.456"
        rx="2.6"
        stroke={colour}
        strokeWidth="4.72"
      />
      <rect
        x={BODY.x}
        y={top}
        width={BODY.width}
        height={BODY.bottom - top}
        rx="9.55"
        fill={colour}
      />
      {trim === "band" && (
        <rect
          x={BODY.x}
          y="275"
          width={BODY.width}
          height="8"
          fill="var(--hero-white)"
        />
      )}
      {trim === "stripes" && (
        <>
          <rect
            x={BODY.x}
            y="259"
            width={BODY.width}
            height="3.4"
            fill="var(--hero-white)"
          />
          <rect
            x={BODY.x}
            y="266"
            width={BODY.width}
            height="3.4"
            fill="var(--hero-white)"
          />
        </>
      )}
      {trim === "dot" && <circle cy="272" r="7" fill="var(--hero-mug)" />}
      <g transform={`translate(0 ${drop})`}>
        <rect
          x="-15.967"
          y="244.321"
          width="31.934"
          height="10.2"
          rx="5.1"
          fill="var(--hero-white)"
        />
        {/* The inside of the cup, which shows as the coffee goes down. */}
        <rect
          x="-14.4"
          y="245.9"
          width="28.8"
          height="7.1"
          rx="3.55"
          fill="var(--hero-mug-inside)"
        />
        <rect
          className={styles.mugCoffee}
          x="-14.4"
          y="245.9"
          width="28.8"
          height="7.1"
          rx="3.55"
          fill="var(--hero-coffee)"
        />
        {/* What a finished cup has down its side. */}
        <rect
          className={styles.mugDrip}
          x="4.6"
          y="251"
          width="3.8"
          height="13"
          rx="1.9"
          fill="var(--hero-coffee)"
        />
        {state === "cooling" && (
          <g
            className={styles.mugSteam}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) onFinished?.();
            }}
          >
            <g className={styles.steamSway}>
              <path
                className={styles.steamRise}
                opacity="0.74"
                d="M-4.594 188.732C-4.594 188.732 -18.209 199.546 -4.594 220.272C-4.594 220.272 5.458 228.833 -4.594 245.504C-4.594 245.504 17.374 233.79 8.558 217.118C-0.259 200.447 -3.359 213.514 -4.594 188.732Z"
                fill="var(--hero-steam)"
              />
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

/** Puts something drawn for the left of the desk on the side it belongs. */
export const sideTransform = (side: Side) =>
  side === "right" ? `translate(${MIRROR_X} 0) scale(-1 1)` : undefined;

// The mug on the desk. A fresh one steams, cools and is drunk over the next
// few minutes, by which time it is ready to be taken away.
export function DeskMug() {
  const { mug, setMug, reducedMotion } = useStage();
  // Someone who asks for reduced motion sees the finished cup, and it stays
  // finished if they change their mind.
  useEffect(() => {
    if (reducedMotion && mug.fresh) setMug({ fresh: false });
  }, [reducedMotion, mug.fresh, setMug]);
  if (!mug.onDesk) return null;
  return (
    <g data-part="mug" transform={sideTransform(mug.side)}>
      <g transform={`translate(${MUG.cx} 0)`}>
        <MugArt
          design={mug.design}
          state={mug.fresh ? "cooling" : "finished"}
          onFinished={() => setMug({ fresh: false })}
        />
      </g>
    </g>
  );
}
