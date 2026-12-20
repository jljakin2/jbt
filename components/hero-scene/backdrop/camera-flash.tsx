"use client";

import { useRef } from "react";
import styles from "./backdrop.module.css";

/** Where the flash goes off, and how far its light reaches. */
const FLASH = { cx: 132, cy: 146, r: 46 };

// His camera takes a picture when it is clicked: one flash, and nothing for
// someone who asked for reduced motion.
export function CameraFlash({ children }: { children: React.ReactNode }) {
  const flash = useRef<SVGCircleElement>(null);
  return (
    <g
      className={styles.clickable}
      data-click
      onClick={() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          return;
        flash.current?.animate(
          [
            { opacity: 0.95, transform: "scale(0.25)" },
            { opacity: 0, transform: "scale(1)" },
          ],
          { duration: 450, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        );
      }}
    >
      {children}
      <circle
        ref={flash}
        className={styles.flash}
        cx={FLASH.cx}
        cy={FLASH.cy}
        r={FLASH.r}
        fill="var(--hero-room-flash)"
        opacity="0"
      />
    </g>
  );
}
