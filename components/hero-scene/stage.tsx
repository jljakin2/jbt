"use client";

import { useEffect, useRef } from "react";
import { STAGE } from "./geometry";
import styles from "./hero-scene.module.css";

type StageProps = {
  label: string;
  children: React.ReactNode;
};

// Renders the frame and decides when the scene may move: only once hydrated,
// while the tab is visible and the frame is on screen, and never for someone
// who asked for reduced motion.
export function Stage({ label, children }: StageProps) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    const sync = () => {
      const playing = onScreen && !document.hidden && !reducedMotion.matches;
      el.dataset.stage = playing ? "playing" : "paused";
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
      delete el.dataset.stage;
    };
  }, []);

  return (
    <svg
      ref={ref}
      className={styles.stage}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      fill="none"
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  );
}
