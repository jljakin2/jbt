"use client";

import { useEffect, useRef } from "react";
import { Kid } from "../../actors/kid";
import {
  collectKid,
  kidAttributes,
  poseKid,
  type KidParts,
} from "../../actors/kid-rig";
import type { Side } from "../../geometry";
import { setCompany, Slot, useStage } from "../../stage";
import { useTimeline } from "../use-timeline";
import { DURATION, frameAt } from "./timeline";

/** How far Jeff's eyes travel after the boys, in stage units. */
const GLANCE = { x: 5.5, y: 2.2 };
/** How far he turns his head to the little one, in degrees. */
const TURN = 2;

// The boys run through behind Jeff. They come in on the cup's side, so the
// little one stops on the other, where he can be seen.
export function KidsRun({ onEnd }: { onEnd: () => void }) {
  const { frame, mug, directJeff } = useStage();
  const enter = useRef<Side>(mug.side).current;
  const toward = enter === "left" ? 1 : -1;

  const cast = useRef<SVGGElement>(null);
  const rigs = useRef<KidParts[]>();

  useTimeline(
    DURATION[enter],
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
        tilt: toward * TURN * jeff.turned,
        typing: jeff.typing,
      });
    },
    onEnd,
  );

  // They pass behind him on both sides.
  useEffect(() => {
    setCompany(frame, "both");
    return () => setCompany(frame, null);
  }, [frame]);

  // Drawn back to front: the runners, then the little one in front of them.
  const offstage = frameAt(0, enter).kids;
  const paint = [
    ...offstage.filter(({ spec }) => spec.gait === "run").reverse(),
    ...offstage.filter(({ spec }) => spec.gait === "toddle"),
  ];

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
