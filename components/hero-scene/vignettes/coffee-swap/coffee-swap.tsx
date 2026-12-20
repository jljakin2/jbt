"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { WifeArm, WifeBody } from "../../actors/wife";
import {
  collectRig,
  poseRig,
  rigAttributes,
  type RigParts,
} from "../../actors/wife-rig";
import { holdBlinks } from "../../jeff";
import { CUP_COUNT, steamInTime } from "../../mug";
import { Slot, useStage } from "../../stage";
import { useTimeline } from "../use-timeline";
import { CUES, DURATION, LOWERING, poseAt } from "./timeline";

// She brings him a coffee and sets it down on the desk. The first time the
// desk has no cup on it; when he asks for another, it takes the place of
// the one that is there.
export function CoffeeSwap({ onEnd }: { onEnd: () => void }) {
  const { frame, mug, setMug, directJeff } = useStage();
  const side = useRef(mug.side).current;
  // Any cup from the cupboard, but not the one already on the desk.
  const fresh = useRef(
    mug.onDesk
      ? (mug.design + 1 + Math.floor(Math.random() * (CUP_COUNT - 1))) %
          CUP_COUNT
      : Math.floor(Math.random() * CUP_COUNT),
  ).current;
  const body = useRef<SVGGElement>(null);
  const arm = useRef<SVGGElement>(null);
  const rig = useRef<RigParts>();
  const cue = useRef(0);
  const eyesOpen = useRef(false);

  // The cup goes onto the desk through React straight away, so it is never
  // missing for a frame between her hand and the desk.
  const cues = [
    // A cup that is there already is gone as she starts to lower the new
    // one onto its place, so the two are never seen stacked.
    {
      at: CUES.setDown - LOWERING,
      run: () => flushSync(() => setMug({ onDesk: false })),
    },
    {
      at: CUES.setDown,
      run: () =>
        flushSync(() => setMug({ design: fresh, fresh: true, onDesk: true })),
    },
  ];

  useTimeline(
    DURATION,
    (t) => {
      while (cue.current < cues.length && t >= cues[cue.current].at) {
        cues[cue.current++].run();
      }
      if (!rig.current) {
        rig.current = collectRig(body.current, arm.current);
        if (frame && arm.current) steamInTime(frame, arm.current);
      }

      // His blinks are put off, so that his eyes are open when the two of
      // them look at each other.
      if (frame) eyesOpen.current ||= holdBlinks(frame);

      const { jeff, ...pose } = poseAt(t, side);
      poseRig(rig.current, pose);

      // His eyes and his head answer her; his arms stay where they are.
      const toward = side === "left" ? 1 : -1;
      directJeff({
        gaze: { x: toward * jeff.gaze.x, y: jeff.gaze.y },
        tilt: toward * jeff.tilt,
        lift: jeff.lift,
        typing: jeff.typing,
      });
    },
    onEnd,
  );

  const offstage = rigAttributes(poseAt(0, side));

  return (
    <>
      <Slot layer="backstage">
        <g ref={body}>
          <WifeBody at={offstage} />
        </g>
      </Slot>
      <Slot layer="downstage">
        <g ref={arm}>
          <WifeArm at={offstage} mug={fresh} />
        </g>
      </Slot>
    </>
  );
}
