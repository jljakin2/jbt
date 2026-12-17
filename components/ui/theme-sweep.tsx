"use client";

import { useId, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";

import { Button } from "./button";

type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransition;
};

const rays = [0, 45, 90, 135, 180, 225, 270, 315];

export function ThemeSweep({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const maskId = useId();
  const isDark = resolvedTheme === "dark";
  const next = isDark ? "light" : "dark";
  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring", duration: 0.5, bounce: 0.15 };

  const sweep = (event: MouseEvent<HTMLButtonElement>) => {
    const doc: ViewTransitionDocument = document;
    const root = document.documentElement;
    if ("themeSweep" in root.dataset) {
      return;
    }
    if (!doc.startViewTransition || reduceMotion) {
      setTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    let viewTransition: ViewTransition;
    try {
      viewTransition = doc.startViewTransition(() =>
        flushSync(() => setTheme(next)),
      );
    } catch {
      setTheme(next);
      return;
    }
    root.dataset.themeSweep = "";
    let reveal: Animation | undefined;
    let forwarded = false;

    // While the root is captured every tap lands on <html>, which the drawer
    // reads as an outside tap. End the sweep and pass the first tap on instead.
    const forwardTap = (tap: PointerEvent) => {
      tap.stopPropagation();
      if (forwarded) {
        return;
      }
      forwarded = true;
      reveal?.finish();
      viewTransition.finished.then(() =>
        document
          .elementFromPoint(tap.clientX, tap.clientY)
          ?.closest<HTMLElement>("a, button")
          ?.click(),
      );
    };
    document.addEventListener("pointerdown", forwardTap, true);

    viewTransition.ready
      .then(() => {
        reveal = root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.5, 1, 0.89, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    viewTransition.finished.finally(() => {
      document.removeEventListener("pointerdown", forwardTap, true);
      delete root.dataset.themeSweep;
    });
  };

  return (
    <Button
      variant="ghostTouch"
      size="icon"
      className={className}
      aria-label={`Switch to ${next} theme`}
      onClick={sweep}
      data-vaul-no-drag
    >
      <LazyMotion features={domAnimation}>
        <m.svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 text-muted-foreground"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: isDark ? 40 : 90 }}
          transition={transition}
        >
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <m.circle
              r="8.5"
              fill="black"
              stroke="none"
              initial={false}
              animate={{ cx: isDark ? 18.5 : 33, cy: isDark ? 6.5 : 0 }}
              transition={transition}
            />
          </mask>
          <m.circle
            cx="12"
            cy="12"
            stroke="none"
            mask={`url(#${maskId})`}
            initial={false}
            animate={{ r: isDark ? 9 : 5 }}
            transition={transition}
          />
          <m.g
            initial={false}
            animate={{ scale: isDark ? 0 : 1, opacity: isDark ? 0 : 1 }}
            transition={transition}
          >
            {rays.map((angle) => (
              <line
                key={angle}
                x1="12"
                y1="1"
                x2="12"
                y2="3"
                transform={`rotate(${angle} 12 12)`}
              />
            ))}
          </m.g>
        </m.svg>
      </LazyMotion>
    </Button>
  );
}
