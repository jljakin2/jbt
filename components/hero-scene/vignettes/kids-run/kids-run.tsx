"use client";

import { useRef } from "react";
import { Kid } from "../../actors/kid";
import {
  collectKid,
  kidAttributes,
  poseKid,
  type KidParts,
} from "../../actors/kid-rig";
import type { Side } from "../../geometry";
import { Slot, useStage } from "../../stage";
import { useTimeline } from "../use-timeline";
import { DURATION, frameAt } from "./timeline";

/** How far Jeff's eyes travel after the boys, in stage units. */
const GLANCE = { x: 5.5, y: 2 };
/** How far his head turns after them, in degrees. */
const TURN = 2.5;

// The boys chase each other through behind Jeff and back again. They come
// in on the cup's side first.
export function KidsRun({ onEnd }: { onEnd: () => void }) {
  const { mug, directJeff } = useStage();
  const enter = useRef<Side>(mug.side).current;
  const toward = enter === "left" ? 1 : -1;

  const cast = useRef<SVGGElement>(null);
  const rigs = useRef<KidParts[]>();

  useTimeline(
    DURATION,
    (t) => {
      const { kids, jeff } = frameAt(t, enter);
      rigs.current ??= kids.map(({ spec }) =>
        collectKid(
          cast.current?.querySelector(`[data-kid="${spec.id}"]`) ?? null,
        ),
      );
      kids.forEach(({ spec, pose }, i) =>
        poseKid(rigs.current![i], spec, pose),
      );

      directJeff({
        gaze: { x: toward * GLANCE.x * jeff.across, y: GLANCE.y * jeff.down },
        tilt: toward * TURN * jeff.across,
        typing: jeff.typing,
      });
    },
    onEnd,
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
