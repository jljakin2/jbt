"use client";

import { useEffect, useState } from "react";
import styles from "./backdrop.module.css";

type Season = "winter" | "spring" | "summer" | "autumn";

/** The season of each month, January first, where Jeff lives. */
const SEASONS: Season[] = [
  "winter",
  "winter",
  "spring",
  "spring",
  "spring",
  "summer",
  "summer",
  "summer",
  "autumn",
  "autumn",
  "autumn",
  "winter",
];

/**
 * The sun's way across the glass, and the moon's: up from the hills on the
 * left at six, highest at twelve and down behind them on the right at six
 * again.
 */
const ARC = { from: 354, to: 414, low: 98, high: 54 };

function viewAt(now: Date) {
  const hours = now.getHours() + now.getMinutes() / 60;
  const across = ((((hours - 6) % 12) + 12) % 12) / 12;
  return {
    cx: Math.round(ARC.from + (ARC.to - ARC.from) * across),
    cy: Math.round(ARC.low - (ARC.low - ARC.high) * Math.sin(Math.PI * across)),
    season: SEASONS[now.getMonth()],
  };
}

/** What the page is sent with, before it knows the visitor's clock. */
const AT_FIRST = { cx: 364, cy: 61, season: "summer" as Season };

const FLAKES = [
  [350, 48, 1.2],
  [361, 77, 1],
  [372, 55, 1.3],
  [380, 96, 1],
  [392, 46, 1.1],
  [398, 72, 1.3],
  [409, 60, 1],
  [417, 90, 1.2],
  [355, 104, 1.1],
  [405, 106, 1],
] as const;
const BLOSSOM = [
  [352, 127],
  [366, 125],
  [379, 128],
  [398, 127],
  [412, 125],
  [421, 128],
] as const;

// What shows through the glass: the sun by day and the moon by night,
// where the visitor's own clock puts it, and the hills in the season it is.
// It is set once, when the page has loaded, and does not move after that.
export function WindowView() {
  const [view, setView] = useState(AT_FIRST);
  useEffect(() => setView(viewAt(new Date())), []);

  return (
    <g className={styles.view} data-season={view.season}>
      <g fill="var(--hero-room-star)">
        <circle cx="399" cy="52" r="1.3" />
        <circle cx="415" cy="70" r="1" />
        <circle cx="404" cy="80" r="1.2" />
        <circle cx="353" cy="98" r="1" />
      </g>
      <circle cx={view.cx} cy={view.cy} r="9" fill="var(--hero-room-sun)" />
      <path
        d="M342 121C355 108 373 106 388 116C401 108 416 108 426 117V136H342Z"
        fill="var(--hero-room-hill-far)"
      />
      <path
        d="M342 129C358 120 376 122 391 129C404 123 417 123 426 127V136H342Z"
        fill="var(--hero-room-hill)"
      />
      {view.season === "winter" && (
        <g fill="var(--hero-room-flake)">
          {FLAKES.map(([cx, cy, r]) => (
            <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      )}
      {view.season === "spring" && (
        <g fill="var(--hero-room-blossom)">
          {BLOSSOM.map(([cx, cy]) => (
            <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="1.3" />
          ))}
        </g>
      )}
    </g>
  );
}
