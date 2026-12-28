"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import Logo from "../logo";
import { Button } from "../ui/button";
import { aspekta, geistMono } from "./fonts";
import type { DiagramId } from "./catalog";
import styles from "./diagrams.module.css";
import { REGISTRY } from "./registry";

const WIDTHS = { wide: 620, tall: 340 };

/** Sent by scripts/export-diagrams.mjs, with a moment in seconds, to draw that moment and stay there. */
const SEEK = "diagram:seek";

/**
 * A diagram in the site's own style. It plays while it is on screen, and holds
 * its `still` moment before the page is ready and for anyone who asked for
 * reduced motion.
 */
export default function Diagram({ id }: { id: DiagramId }) {
  const { title, mark, alt, loop, still, heights, Scene } = REGISTRY[id];
  const figure = useRef<HTMLElement>(null);
  const clock = useRef(still);
  const [t, setT] = useState(still);
  const [stopped, setStopped] = useState(false);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = figure.current;
    if (!el || stopped) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      // A long gap means the tab was away: carry on from where it was.
      clock.current = (clock.current + Math.min((now - last) / 1000, 0.1)) % loop;
      last = now;
      setT(clock.current);
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        clock.current = still;
        setT(still);
      } else if (onScreen) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.35 },
    );
    const seek = (event: Event) => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setT((event as CustomEvent<number>).detail);
    };

    observer.observe(el);
    reduced.addEventListener("change", sync);
    el.addEventListener(SEEK, seek);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      el.removeEventListener(SEEK, seek);
    };
  }, [loop, still, stopped]);

  const [before, after] = title.split(mark);
  const Icon = stopped ? Play : Pause;

  return (
    <figure ref={figure} className={cn("not-prose my-10", aspekta.variable, geistMono.variable, styles.diagram)} data-diagram={id} data-loop={loop} data-still={still}>
      <figcaption className={styles.title}>
        {before}
        <mark className={styles.mark}>{mark}</mark>
        {after}
      </figcaption>
      {(["wide", "tall"] as const).map((shape) => (
        <svg key={shape} className={cn(styles.scene, styles[shape])} viewBox={`0 0 ${WIDTHS[shape]} ${heights[shape]}`} fill="none" role="img" aria-label={alt}>
          <Scene t={t} tall={shape === "tall"} width={WIDTHS[shape]} height={heights[shape]} id={`${uid}-${shape}`} />
        </svg>
      ))}
      <div className={styles.desk}>
        <span className={styles.sign}>
          <Logo className="" />
          jeffbuildstech.com
        </span>
        <Button variant="link" size="icon" className={styles.toggle} onClick={() => setStopped(!stopped)} aria-label={stopped ? "Play animation" : "Pause animation"}>
          <Icon size={16} fill="currentColor" strokeWidth={0} aria-hidden />
        </Button>
      </div>
    </figure>
  );
}
