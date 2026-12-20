"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { jeffBreaks } from "./jeff-idle";
import { StageWings, useStage } from "./stage";
import { nextUp, VIGNETTES, type Scene, type Vignette } from "./vignettes";

/** Waits in milliseconds, each drawn at random between its two ends. */
export type DirectorTiming = {
  first: [number, number];
  second: [number, number];
  between: [number, number];
};

const TIMING: DirectorTiming = {
  first: [2_500, 3_500],
  second: [2_000, 3_000],
  between: [45_000, 75_000],
};

/**
 * Milliseconds Jeff has been back at work before a scene may start, so his
 * head is home from a break and has been for a moment.
 */
const BACK_AT_WORK = 1_000;

type DirectorProps = {
  vignettes?: Vignette[];
  timing?: DirectorTiming;
};

declare global {
  interface Window {
    /** Development only: put the next vignette on now, or change the waits. */
    __heroDirector?: {
      play: () => void;
      setTiming: (timing: DirectorTiming) => void;
    };
    /** Development only: waits to start with, set before the page loads. */
    __heroTiming?: DirectorTiming;
  }
}

// Puts one vignette on at a time. The first two tell who he is at the pace
// he would say it: the first about three seconds after the stage first
// plays, the second a breath after that one ends. The rest come about a
// minute apart, and only from the scenes that repeat: she brings the one
// cup. Each wait is counted from the end of the scene before, so
// it holds however long the scenes are. A scene that falls due while Jeff
// is on one of his breaks waits until he has been back at work a second,
// and he takes no new break once one is on its way. A wait only runs down
// while the stage is playing, and between vignettes it costs one timer and
// nothing else. A vignette's code is fetched as its wait starts, so it is
// there when its turn comes, and nothing on the stage changes until it has
// arrived.
export function Director({
  vignettes = VIGNETTES,
  timing: givenTiming = TIMING,
}: DirectorProps) {
  const { playing, setDirected, called, call } = useStage();
  const [timing, setTiming] = useState(givenTiming);
  const [onStage, setOnStage] = useState<{ Scene: Scene } | "loading" | null>(
    null,
  );
  const wait = useRef<number | null>(null);
  const played = useRef(0);

  // Puts on whoever's turn it is, or the scene someone asked for, which is
  // extra: it takes nobody's turn, and the wait for the next one carries on
  // after it from where it was.
  const putOn = useCallback(
    (asked?: Vignette) => {
      if (!asked) wait.current = null;
      jeffBreaks.held = true;
      setOnStage("loading");
      (asked ?? nextUp(vignettes, played.current)).load().then(
        (Scene) => {
          if (!asked) played.current++;
          setOnStage({ Scene });
        },
        // It did not arrive: wait again and try it next time.
        () => setOnStage(null),
      );
    },
    [vignettes],
  );

  // A scene asked for by a click goes on at once if the stage is free, and
  // is forgotten if it is not.
  useEffect(() => {
    if (!called) return;
    call(null);
    const asked = vignettes.find((vignette) => vignette.id === called);
    if (asked && playing && !onStage) putOn(asked);
  }, [called, call, vignettes, playing, onStage, putOn]);

  useEffect(() => {
    if (!playing || onStage) return;

    if (wait.current === null) {
      const [min, max] =
        [timing.first, timing.second][played.current] ?? timing.between;
      wait.current = min + Math.random() * (max - min);
    }
    jeffBreaks.held = false;
    const started = performance.now();
    const due = () => {
      const early = jeffBreaks.over + BACK_AT_WORK - performance.now();
      if (early > 0) timer = window.setTimeout(due, early);
      else putOn();
    };
    let timer = window.setTimeout(due, wait.current);
    nextUp(vignettes, played.current)
      .load()
      .catch(() => {});

    return () => {
      window.clearTimeout(timer);
      if (wait.current !== null) wait.current -= performance.now() - started;
    };
  }, [playing, onStage, timing, putOn, vignettes]);

  useEffect(
    () => () => {
      jeffBreaks.held = false;
    },
    [],
  );

  const showing = onStage !== null && onStage !== "loading";
  useEffect(() => {
    setDirected(showing);
    return () => setDirected(false);
  }, [showing, setDirected]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (window.__heroTiming) setTiming(window.__heroTiming);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;

    window.__heroDirector = {
      play: () => {
        if (playing && !onStage) putOn();
      },
      setTiming: (next) => {
        wait.current = null;
        setTiming(next);
      },
    };
    return () => {
      delete window.__heroDirector;
    };
  }, [playing, onStage, putOn]);

  if (!onStage || onStage === "loading") return null;
  return (
    <>
      <StageWings />
      <onStage.Scene onEnd={() => setOnStage(null)} />
    </>
  );
}
