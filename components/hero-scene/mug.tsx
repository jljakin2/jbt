"use client";

import { useEffect } from "react";
import { MIRROR_X, MUG, type Side } from "./geometry";
import styles from "./hero-scene.module.css";
import { useStage } from "./stage";

// The cups in the cupboard, each seen from the side like everything else in
// the room: a flat rim, straight walls and the handle in profile on the left.
// They share that handle, so a hand closes on any of them in the same place.
const CUPS = [
  { colour: "var(--hero-mug)", drop: 0, trim: null },
  { colour: "var(--hero-mug-gold)", drop: 4, trim: "band" },
  { colour: "var(--hero-mug-teal)", drop: 0, trim: "stripes" },
  { colour: "var(--hero-mug-stone)", drop: 2, trim: "dot" },
] as const;

export const CUP_COUNT = CUPS.length;

const BODY = { x: -20, top: MUG.top, width: 40, bottom: 296.4 };

type MugArtProps = {
  design: number;
  /** A fresh cup in a hand, one going cold on the desk, or a finished one. */
  state: "full" | "cooling" | "finished";
  onFinished?: () => void;
};

export function MugArt({ design, state, onFinished }: MugArtProps) {
  const { colour, drop, trim } = CUPS[design % CUPS.length];
  const top = BODY.top + drop;
  const right = BODY.x + BODY.width;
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
        rx="4.6"
        stroke={colour}
        strokeWidth="4.72"
      />
      <path
        d={`M${BODY.x} ${top + 1.6}Q${BODY.x} ${top} ${BODY.x + 1.6} ${top}H${right - 1.6}Q${right} ${top} ${right} ${top + 1.6}V288.4Q${right} ${BODY.bottom} ${right - 8} ${BODY.bottom}H${BODY.x + 8}Q${BODY.x} ${BODY.bottom} ${BODY.x} 288.4Z`}
        fill={colour}
      />
      {trim === "band" && (
        <rect
          x={BODY.x}
          y="273"
          width={BODY.width}
          height="7"
          fill="var(--hero-white)"
        />
      )}
      {trim === "stripes" && (
        <>
          <rect
            x={BODY.x}
            y="259"
            width={BODY.width}
            height="3.2"
            fill="var(--hero-white)"
          />
          <rect
            x={BODY.x}
            y="265.4"
            width={BODY.width}
            height="3.2"
            fill="var(--hero-white)"
          />
        </>
      )}
      {trim === "dot" && <circle cy="273" r="6.5" fill="var(--hero-mug)" />}
      <g transform={`translate(0 ${drop})`}>
        {/* The lip: all that shows of the rim from the side. */}
        <rect
          x={BODY.x}
          y={BODY.top}
          width={BODY.width}
          height="2.4"
          rx="1.2"
          fill="var(--hero-white)"
          opacity="0.55"
        />
        {/* What a finished cup has on its lip and down its side. */}
        <path
          className={styles.mugDrip}
          d={`M1.6 ${BODY.top + 1.2}A1.2 1.2 0 0 1 2.8 ${BODY.top}H12.8A1.2 1.2 0 0 1 14 ${BODY.top + 1.2}V${BODY.top + 2.6}H12.4V${BODY.top + 12.4}A1.8 1.8 0 0 1 8.8 ${BODY.top + 12.4}V${BODY.top + 2.6}H1.6Z`}
          fill="var(--hero-coffee)"
        />
        {state !== "finished" && (
          <g
            className={styles.mugSteam}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) onFinished?.();
            }}
          >
            <g
              transform={`translate(0 ${BODY.top + 1}) scale(0.72) translate(0 -245.5)`}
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
