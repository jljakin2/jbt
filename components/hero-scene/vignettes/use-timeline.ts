import { useEffect, useRef } from "react";
import { useStage } from "../stage";

// Runs a vignette's clock. Time only passes while the stage is playing, so a
// vignette freezes where it is when the hero scrolls away or the tab is
// hidden, and carries on from the same frame when it comes back. If reduced
// motion is switched on part-way, it goes straight to its last frame and ends.
export function useTimeline(
  duration: number,
  onFrame: (seconds: number) => void,
  onEnd: () => void,
) {
  const { playing, reducedMotion } = useStage();
  const elapsed = useRef(0);
  const callbacks = useRef({ onFrame, onEnd });
  callbacks.current = { onFrame, onEnd };

  useEffect(() => {
    if (!playing && !reducedMotion) return;

    let last: number | null = null;
    let request = requestAnimationFrame(function tick(now) {
      // A stalled frame moves the scene on by a little, never a jump.
      if (last !== null) elapsed.current += Math.min(now - last, 50) / 1000;
      if (reducedMotion) elapsed.current = duration;
      last = now;

      const t = Math.min(elapsed.current, duration);
      callbacks.current.onFrame(t);
      if (t < duration) request = requestAnimationFrame(tick);
      else callbacks.current.onEnd();
    });

    return () => cancelAnimationFrame(request);
  }, [playing, reducedMotion, duration]);
}
