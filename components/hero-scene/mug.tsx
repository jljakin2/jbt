"use client";

import { useEffect } from "react";
import { MIRROR_X, MUG, type Side } from "./geometry";
import styles from "./hero-scene.module.css";
import { useStage } from "./stage";

// The cups in the cupboard are the hand-thrown kind a good coffee shop
// pours into: a matt glaze dipped to a straight line over a bare clay foot,
// with a few flecks of iron in it. Each is seen from the side like
// everything else in the room: a flat rim, straight walls and the handle in
// profile on the left. They share that handle, so a hand closes on any of
// them in the same place.
const CUPS = [
  { colour: "var(--hero-cup-oat)", drop: 0 },
  { colour: "var(--hero-cup-sage)", drop: 4 },
  { colour: "var(--hero-cup-ink)", drop: 0 },
  { colour: "var(--hero-cup-blue)", drop: 2 },
] as const;

/** Where the glaze stops and the clay shows. */
const FOOT = 286.5;
/** Flecks in the glaze, the same on every cup. */
const FLECKS = [
  [-13, 262, 0.8],
  [-4, 271, 0.6],
  [6, 259, 0.7],
  [12, 277, 0.8],
  [-9, 281, 0.6],
  [15, 266, 0.5],
  [1, 280, 0.5],
] as const;

export const CUP_COUNT = CUPS.length;

const BODY = { x: -20, top: MUG.top, width: 40, bottom: 296.4 };
/** The outside of the handle's loop. */
const HANDLE = { x: -32 };

type Design = { design: number };

/** A cup without its steam: its middle on x = 0, and its foot where the desk is. */
export function Cup({ design }: Design) {
  const { colour, drop } = CUPS[design % CUPS.length];
  const top = BODY.top + drop;
  const right = BODY.x + BODY.width;
  return (
    <>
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
        d={`M${BODY.x} ${FOOT - 1}H${right}V286.4Q${right} ${BODY.bottom} ${right - 10} ${BODY.bottom}H${BODY.x + 10}Q${BODY.x} ${BODY.bottom} ${BODY.x} 286.4Z`}
        fill="var(--hero-cup-clay)"
      />
      <path
        d={`M${BODY.x} ${top + 1.6}Q${BODY.x} ${top} ${BODY.x + 1.6} ${top}H${right - 1.6}Q${right} ${top} ${right} ${top + 1.6}V${FOOT}H${BODY.x}Z`}
        fill={colour}
      />
      <g fill="var(--hero-cup-speck)" opacity="0.45">
        {FLECKS.filter(([, y]) => y > top + 4).map(([x, y, r]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      {/* The lip: all that shows of the rim from the side. */}
      <rect
        x={BODY.x}
        y={top}
        width={BODY.width}
        height="2.4"
        rx="1.2"
        fill="var(--hero-white)"
        opacity="0.45"
      />
    </>
  );
}

type SteamProps = Design & {
  onFinished?: () => void;
  /** A carried cup's steam is moved by whoever carries it: its first place. */
  carried?: string;
};

// The wisp over a cup. Whether it shows is up to the cup it is drawn in.
function Steam({ design, onFinished, carried }: SteamProps) {
  const { drop } = CUPS[design % CUPS.length];
  return (
    <g
      className={styles.mugSteam}
      transform={`translate(0 ${drop})`}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onFinished?.();
      }}
    >
      <g data-rig={carried ? "steam" : undefined} transform={carried}>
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
    </g>
  );
}

type MugArtProps = Design & {
  /** A fresh cup, or a finished one: as clean, and with no steam. */
  state: "full" | "finished";
  /** Where its steam starts out, for whoever carries it to move. */
  steam?: string;
};

/** A cup in someone's hand. */
export function MugArt({ design, state, steam }: MugArtProps) {
  return (
    <g className={state === "full" ? styles.mugFull : undefined}>
      <Cup design={design} />
      {state === "full" && <Steam design={design} carried={steam} />}
    </g>
  );
}

const DESK_STEAM = "mug-steam";
const clockOf = (animation: Animation) =>
  animation instanceof CSSAnimation ? animation.animationName : "";

/**
 * Sets the steam of the cup drawn under `carried` going in time with the
 * steam of the cup on the desk, so that it carries on without a skip when
 * that cup is set down in its place.
 */
export function steamInTime(frame: SVGSVGElement, carried: Element) {
  const desk = frame.querySelector(`[data-part="${DESK_STEAM}"]`);
  if (!desk) return;
  const times = new Map(
    desk
      .getAnimations({ subtree: true })
      .map((animation) => [clockOf(animation), animation.currentTime]),
  );
  carried.getAnimations({ subtree: true }).forEach((animation) => {
    const time = times.get(clockOf(animation));
    if (time != null) animation.currentTime = time;
  });
}

/** Puts something drawn for the left of the desk on the side it belongs. */
export const sideTransform = (side: Side) =>
  side === "right" ? `translate(${MIRROR_X} 0) scale(-1 1)` : undefined;

// The mug on the desk, once she has brought it. It steams, cools and is
// drunk in the next half a minute or so. Its steam
// is drawn the whole time, seen or not, and the cup itself is all that comes
// and goes: steam that started or stopped being drawn would have the browser
// draw the desk and the laptop afresh, and their edges would shift.
export function DeskMug() {
  const { mug, setMug, reducedMotion, call } = useStage();
  // Someone who asks for reduced motion sees the finished cup, and it stays
  // finished if they change their mind.
  // Nobody brings them one either, so theirs is on the desk already.
  useEffect(() => {
    if (reducedMotion && (mug.fresh || !mug.onDesk)) {
      setMug({ fresh: false, onDesk: true });
    }
  }, [reducedMotion, mug.fresh, mug.onDesk, setMug]);
  return (
    <g transform={sideTransform(mug.side)}>
      <g
        className={mug.onDesk && mug.fresh ? styles.mugCooling : undefined}
        transform={`translate(${MUG.cx} 0)`}
      >
        {/* As large as any cup, so the desk is drawn the same without one. */}
        <rect
          x={HANDLE.x}
          y={BODY.top}
          width={BODY.x + BODY.width - HANDLE.x}
          height={BODY.bottom - BODY.top}
          opacity="0"
        />
        {mug.onDesk && (
          // A click on his cup asks her for another.
          <g
            data-part="mug"
            data-click
            className={styles.mugAsk}
            onClick={() => call("coffee-swap")}
          >
            <Cup design={mug.design} />
          </g>
        )}
        <g data-part={DESK_STEAM}>
          <Steam
            design={mug.design}
            onFinished={() => setMug({ fresh: false })}
          />
        </g>
      </g>
    </g>
  );
}
