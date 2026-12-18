"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { WifeArm, WifeBody } from "../../actors/wife";
import {
  collectRig,
  poseRig,
  rigAttributes,
  type RigParts,
} from "../../actors/wife-rig";
import { CUP_COUNT } from "../../mug";
import { setCompany, setWings, Slot, useStage } from "../../stage";
import { useTimeline } from "../use-timeline";
import { CUES, DURATION, poseAt } from "./timeline";

/** How far Jeff's eyes travel to the fresh cup, in stage units. */
const GLANCE = { x: 5.5, y: 2.4 };

// She takes the finished cup away and brings a fresh one, in a different cup,
// back on the other side.
export function CoffeeSwap({ onEnd }: { onEnd: () => void }) {
  const { frame, mug, setMug, directJeff } = useStage();
  const from = useRef(mug.side).current;
  const to = from === "right" ? "left" : "right";
  const fresh = useRef(
    (mug.design + 1 + Math.floor(Math.random() * (CUP_COUNT - 1))) % CUP_COUNT,
  ).current;
  const [inHand, setInHand] = useState({
    design: mug.design,
    state: "finished" as "finished" | "full",
  });

  const body = useRef<SVGGElement>(null);
  const arm = useRef<SVGGElement>(null);
  const rig = useRef<RigParts>();
  const cue = useRef(0);

  // Mug changes go through React straight away, so the cup in her hand and
  // the cup on the desk are never both missing for a frame.
  const cues = [
    // Whatever is left in the cup she has come for, it is finished now.
    { at: 0.65, run: () => setMug({ fresh: false }) },
    { at: CUES.pickUp, run: () => flushSync(() => setMug({ onDesk: false })) },
    // Out of sight between the halves, the cup in her hand becomes the new one.
    { at: 3.05, run: () => setInHand({ design: fresh, state: "full" }) },
    {
      at: CUES.setDown,
      run: () =>
        flushSync(() =>
          setMug({ side: to, onDesk: true, design: fresh, fresh: true }),
        ),
    },
  ];

  useTimeline(
    DURATION,
    (t) => {
      rig.current ??= collectRig(body.current, arm.current);
      while (cue.current < cues.length && t >= cues[cue.current].at) {
        cues[cue.current++].run();
      }

      const pose = poseAt(t, from);
      poseRig(rig.current, pose);
      setWings(frame, pose.edgeFade);
      setCompany(frame, pose.inView ? pose.side : null);

      // Jeff only spends his eyes on it, and stops typing while he looks.
      const toward = to === "left" ? -1 : 1;
      directJeff({
        gaze: {
          x: toward * GLANCE.x * pose.jeffGlance,
          y: GLANCE.y * pose.jeffGlance,
        },
        typing: !pose.jeffPauses,
      });
    },
    onEnd,
  );

  useEffect(() => () => setCompany(frame, null), [frame]);

  const offstage = rigAttributes(poseAt(0, from));

  return (
    <>
      <Slot layer="backstage">
        <g ref={body}>
          <WifeBody at={offstage} />
        </g>
      </Slot>
      <Slot layer="downstage">
        <g ref={arm}>
          <WifeArm at={offstage} mug={inHand} />
        </g>
      </Slot>
    </>
  );
}
