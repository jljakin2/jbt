"use client";

import { useState } from "react";
import styles from "./backdrop.module.css";

// The reading corner, with a lamp that can be switched by hand. Until
// someone does, it is on at night and off by day. A click anywhere on the
// lamp turns it over from whichever it is.
export function LampSwitch({
  children,
  ...group
}: React.SVGProps<SVGGElement>) {
  const [lamp, setLamp] = useState<"on" | "off">();
  return (
    <g
      {...group}
      className={styles.corner}
      data-lamp={lamp}
      onClick={(event) => {
        if (!(event.target as Element).closest('[data-part="lamp"]')) return;
        const night = document.documentElement.classList.contains("dark");
        setLamp((was) =>
          (was ?? (night ? "on" : "off")) === "on" ? "off" : "on",
        );
      }}
    >
      {children}
    </g>
  );
}
