"use client";

import { useRef } from "react";
import { Kid } from "../../actors/kid";
import {
  collectKid,
  kidAttributes,
  poseKid,
  type KidRig,
} from "../../actors/kid-rig";
import type { Side } from "../../geometry";
import { Slot, useStage } from "../../stage";
import { useTimeline } from "../use-timeline";
import { DURATION, PEEK_DURATION, frameAt, peekAt } from "./timeline";

/** How far Jeff's eyes travel after the boys, in stage units. */
const GLANCE = { x: 5.5, y: 2 };
/** How far his head turns after them, in degrees. */
const TURN = 2.5;

/** The side they come in by next: the other one each time it is put on. */
let nextEnter: Side = "right";

// The boys chase each other through behind Jeff and back again, and then
// the littlest pops up beside him.
export function KidsRun({ onEnd }: { onEnd: () => void }) {
  const { directJeff } = useStage();
  const enter = useRef(nextEnter).current;
  const toward = enter === "left" ? 1 : -1;

  const cast = useRef<SVGGElement>(null);
  const rigs = useRef<KidRig[]>();

  useTimeline(
    DURATION + PEEK_DURATION,
    (t) => {
      const { kids, jeff } = frameAt(Math.min(t, DURATION), enter);
      rigs.current ??= kids.map(({ spec }) =>
        collectKid(
          cast.current?.querySelector(`[data-kid="${spec.id}"]`) ?? null,
        ),
      );
      // After the chase the dinosaur pops up beside his father, at the end
      // he ran out by; his brothers stay where they stopped.
      const peek = t > DURATION ? peekAt(t - DURATION, enter) : null;
      kids.forEach(({ spec, pose }, i) =>
        poseKid(rigs.current![i], spec, spec === peek?.spec ? peek.pose : pose),
      );
      if (peek) {
        cast.current
          ?.querySelector(`[data-kid="${peek.spec.id}"]`)
          ?.setAttribute("transform", `translate(0 ${peek.down.toFixed(2)})`);
        directJeff(peek.jeff);
        return;
      }

      directJeff({
        gaze: { x: toward * GLANCE.x * jeff.across, y: GLANCE.y * jeff.down },
        tilt: toward * TURN * jeff.across,
        typing: jeff.typing,
      });
    },
    () => {
      nextEnter = enter === "right" ? "left" : "right";
      onEnd();
    },
  );

  // Drawn back to front: the biggest furthest away, the little one nearest.
  const paint = [...frameAt(0, enter).kids].sort(
    (a, b) => b.spec.height - a.spec.height,
  );

  return (
    <Slot layer="backstage">
      <g ref={cast}>
        {paint.map(({ spec, pose }) => (
          <g key={spec.id} data-kid={spec.id}>
            <Kid spec={spec} at={kidAttributes(spec, pose)} />
          </g>
        ))}
      </g>
    </Slot>
  );
}
