import { MugArt } from "../mug";
import { ARM, FIST, type RigAttributes } from "./wife-rig";
import { HAIR_BEHIND_NECK } from "./wife-shapes";

// She is drawn around the base of her neck and stands behind the desk, so the
// body goes in backstage and the reaching arm, with whatever it holds, goes
// downstage. Each `data-rig` part is moved by poseRig; `at` gives the pose
// the parts are first drawn in. The side drawn at -x is the outside of the
// desk: her ear is tucked there and that arm does the work.
//
// Her outlines are in wife-shapes: each is drawn square on, for when she is
// at the desk, and three-quarters on, for walking, and the rig redraws them
// from the one to the other as she turns. Each arm is there twice, in front
// of her and behind, because the one on her far side as she walks belongs
// behind her.

type PartProps = { at: RigAttributes };

const FINGERS = [
  { x: -10.8, length: 21 },
  { x: -5.4, length: 23 },
  { x: 0, length: 22 },
  { x: 5.4, length: 18 },
];

const SKIN = "var(--hero-wife-skin)";
const HAIR = "var(--hero-wife-hair)";
const HAIR_LIGHT = "var(--hero-wife-hair-light)";

/** Her other arm, which hangs at her side with the hand relaxed. */
function FarArm({ at, behind }: PartProps & { behind?: boolean }) {
  const t = at.transform;
  const suffix = behind ? "Behind" : "";
  return (
    <g
      data-rig={`farArm${suffix}`}
      display={behind ? at.display.farArmBehind : at.display.farArm}
    >
      <g data-rig={`farUpper${suffix}`} transform={t.farUpper}>
        <g data-rig={`farFore${suffix}`} transform={t.farFore}>
          <path d={`M-8.5 0H8.5L7 ${ARM.fore}H-7Z`} fill={SKIN} />
          <g transform={`translate(0 ${ARM.fore})`}>
            <path d={`M-7 0L-11 ${FIST}H11L7 0Z`} fill={SKIN} />
            <circle r="7" fill={SKIN} />
            {FINGERS.map(({ x, length }) => (
              <rect
                key={x}
                x={x}
                y={FIST - 2}
                width="5.4"
                height={0.85 * length + 4}
                rx="2.7"
                fill={SKIN}
              />
            ))}
            <circle cy={FIST} r="11" fill={SKIN} />
          </g>
          <circle r="8.5" fill={SKIN} />
        </g>
        <path d={`M-10 0H10L8.5 ${ARM.upper}H-8.5Z`} fill={SKIN} />
        <circle r="10" fill={SKIN} />
      </g>
    </g>
  );
}

/** The arm she works with, from the shoulder to the fingers. */
function WorkingArm({ at, behind }: PartProps & { behind?: boolean }) {
  const t = at.transform;
  const suffix = behind ? "Behind" : "";
  return (
    <g data-rig={`upper${suffix}`} transform={t.upper}>
      <g data-rig={`fore${suffix}`} transform={t.fore}>
        <path d={`M-8.5 0H8.5L7 ${ARM.fore}H-7Z`} fill={SKIN} />
        {/* The hand: a fist seen side-on, its middle FIST past the wrist. */}
        <g transform={`translate(0 ${ARM.fore})`}>
          <path d={`M-7 0L-11 ${FIST}H11L7 0Z`} fill={SKIN} />
          <circle r="7" fill={SKIN} />
          <g data-rig={`fingers${suffix}`} transform={t.fingers}>
            {FINGERS.map(({ x, length }) => (
              <rect
                key={x}
                x={x}
                y={FIST + 2}
                width="5.4"
                height={length}
                rx="2.7"
                fill={SKIN}
              />
            ))}
          </g>
          <rect
            data-rig={`thumb${suffix}`}
            transform={t.thumb}
            x="-8"
            y="-15.5"
            width="15"
            height="8"
            rx="4"
            fill={SKIN}
          />
          <circle cy={FIST} r="11" fill={SKIN} />
        </g>
        <circle r="8.5" fill={SKIN} />
      </g>
      <path d={`M-10 0H10L8.5 ${ARM.upper}H-8.5Z`} fill={SKIN} />
      <circle r="10" fill={SKIN} />
    </g>
  );
}

export function WifeBody({ at }: PartProps) {
  const t = at.transform;
  const o = at.opacity;
  const d = at.d;
  return (
    <g data-rig="body" transform={t.body}>
      <FarArm at={at} behind />
      <g data-rig="armBehind" display={at.display.armBehind}>
        <WorkingArm at={at} behind />
      </g>
      <g data-rig="hairBack" transform={t.hairBack}>
        <path data-rig="hairMass" d={d.hairMass} fill={HAIR} />
        <path data-rig="farLock" d={d.farLock} fill={HAIR} />
        <path
          data-rig="hairDeep"
          d={HAIR_BEHIND_NECK}
          fill="var(--hero-wife-hair-deep)"
          opacity={o.hairDeep}
        />
        <g
          data-rig="strandsBack"
          transform={t.strandsBack}
          opacity={o.strandsBack}
          fill={HAIR_LIGHT}
        >
          <path d="M-45 22C-52 33 -45 44 -47 55C-49 66 -43 74 -36 82C-46 76 -54 66 -52 55C-50 44 -54 33 -45 22Z" />
          <path d="M36 14C41 25 36 33 38 43C40 53 43 61 37 72C44 63 46 53 43 43C40 33 42 25 36 14Z" />
        </g>
      </g>
      <g data-rig="neck" transform={t.neck}>
        <path data-rig="throat" d={d.throat} fill={SKIN} />
        <g style={{ mixBlendMode: "multiply" }} opacity="0.5">
          <path
            data-rig="neckShade"
            d={d.neckShade}
            fill="var(--hero-skin-shade)"
          />
        </g>
      </g>
      <g data-rig="torso" transform={t.torso}>
        <path data-rig="shoulders" d={d.shoulders} fill={SKIN} />
        <path data-rig="top" d={d.top} fill="var(--hero-wife-top)" />
      </g>
      <FarArm at={at} />
      <g data-rig="head" transform={t.head}>
        <path data-rig="face" d={d.face} fill={SKIN} />
        <path data-rig="ear" d={d.ear} fill={SKIN} />
        <path
          data-rig="otherEar"
          d={d.otherEar}
          fill={SKIN}
          opacity={o.otherEar}
        />
        <g
          data-rig="earShade"
          transform={t.earShade}
          opacity={o.earShade}
          style={{ mixBlendMode: "multiply" }}
        >
          <path
            d="M-21 -3C-25 -4 -26 1 -25 5C-24 8 -22 9 -20 7Z"
            fill="var(--hero-skin-shade)"
            opacity="0.35"
          />
        </g>
        <path data-rig="fringe" d={d.fringe} fill={HAIR} />
        <g data-rig="features" transform={t.features}>
          <path data-rig="browLeft" d={d.browLeft} fill={HAIR} />
          <path data-rig="browRight" d={d.browRight} fill={HAIR} />
          <g data-rig="eyes" transform={t.eyes} fill="var(--hero-eye)">
            <path data-rig="eyeLeft" d={d.eyeLeft} />
            <path data-rig="eyeRight" d={d.eyeRight} />
          </g>
          <g style={{ mixBlendMode: "multiply" }}>
            <path data-rig="mouth" d={d.mouth} fill="var(--hero-skin-shade)" />
          </g>
        </g>
        <g data-rig="locks" transform={t.locks}>
          <path data-rig="lockRight" d={d.lockRight} fill={HAIR} />
          <path data-rig="lockLeft" d={d.lockLeft} fill={HAIR} />
          <g data-rig="strands" opacity={o.strands} fill={HAIR_LIGHT}>
            <path d="M40 0C46 10 42 20 40 29C38 38 44 45 43 54C42 62 38 70 32 78C41 72 47 63 46 54C45 45 41 38 43 29C45 20 46 10 40 0Z" />
            <path d="M-27 40C-31 48 -25 54 -28 62C-30 69 -26 75 -21 80C-28 75 -33 69 -31 62C-29 54 -33 48 -27 40Z" />
          </g>
          <g
            data-rig="strandsLock"
            transform={t.strandsLock}
            opacity={o.strandsLock}
          >
            <path
              d="M-25 20C-29 30 -24 38 -27 48C-29 57 -25 66 -22 74C-28 66 -33 57 -31 48C-29 38 -31 30 -25 20Z"
              fill={HAIR_LIGHT}
            />
          </g>
        </g>
        <g stroke="var(--hero-wife-gold)" strokeWidth="1.6" fill="none">
          <path data-rig="ring" d={d.ring} opacity={o.ring} />
          <circle
            data-rig="otherRing"
            cx="24"
            cy="15.5"
            r="4.4"
            opacity={o.otherRing}
          />
        </g>
      </g>
    </g>
  );
}

type ArmProps = PartProps & {
  /** The cup in her hand, which only shows while she is holding it. */
  mug: Pick<React.ComponentProps<typeof MugArt>, "design" | "state">;
};

export function WifeArm({ at, mug }: ArmProps) {
  const t = at.transform;
  return (
    <>
      <g data-rig="stage" transform={t.stage}>
        <g data-rig="mug" transform={t.mug} opacity={at.opacity.mug}>
          <MugArt {...mug} />
        </g>
      </g>
      <g data-rig="armRoot" transform={t.armRoot}>
        <g data-rig="arm" display={at.display.arm}>
          <WorkingArm at={at} />
        </g>
      </g>
    </>
  );
}
