import { MugArt } from "../mug";
import { ARM, FIST, type RigAttributes } from "./wife-rig";
import { STAGE } from "../geometry";
import { COLLAR, HEAD } from "./wife-shapes";

// She is drawn around the base of her neck and stands behind the desk, so the
// body goes in backstage and the reaching arm, with whatever it holds, goes
// downstage. Each `data-rig` part is moved by poseRig; `at` gives the pose
// the parts are first drawn in. The side drawn at -x is the outside of the
// desk, and that arm does the work.
//
// Her drawing is in wife-shapes. Her head is one drawing whose features
// slide as she turns it; her neck, shoulders and top are redrawn from
// square on to three-quarters on as she turns. Her other arm is always
// behind her. The arm she works with hangs behind the desk and is in front
// of it only while it is over the cup.

type PartProps = { at: RigAttributes };

const FINGERS = [
  { x: -10.8, length: 21 },
  { x: -5.4, length: 23 },
  { x: 0, length: 22 },
  { x: 5.4, length: 18 },
];

const SKIN = "var(--hero-wife-skin)";
const HAIR = "var(--hero-wife-hair)";
const HAIR_DEEP = "var(--hero-wife-hair-deep)";

/** Her other arm, which hangs at her side with the hand relaxed. */
function FarArm({ at }: PartProps) {
  const t = at.transform;
  return (
    <g data-rig="farUpper" transform={t.farUpper}>
      <g data-rig="farFore" transform={t.farFore}>
        <path d={`M-7.5 0H7.5L6.5 ${ARM.fore}H-6.5Z`} fill={SKIN} />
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
        <circle r="7.5" fill={SKIN} />
      </g>
      <path d={`M-8.5 0H8.5L7.5 ${ARM.upper}H-7.5Z`} fill={SKIN} />
      <circle r="8.5" fill={SKIN} />
    </g>
  );
}

/** The arm she works with, from the shoulder to the fingers. */
function WorkingArm({ at }: PartProps) {
  const t = at.transform;
  return (
    <g data-rig="upper" transform={t.upper}>
      <g data-rig="fore" transform={t.fore}>
        <path
          data-rig="foreBone"
          transform={t.foreBone}
          d={`M-7.5 0H7.5L6.5 ${ARM.fore}H-6.5Z`}
          fill={SKIN}
        />
        {/* The hand: a fist seen side-on, its middle FIST past the wrist. */}
        <g data-rig="hand" transform={t.hand}>
          <path d={`M-7 0L-11 ${FIST}H11L7 0Z`} fill={SKIN} />
          <circle r="7" fill={SKIN} />
          <g data-rig="fingers" transform={t.fingers}>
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
            data-rig="thumb"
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
        <circle r="7.5" fill={SKIN} />
      </g>
      <path
        data-rig="upperBone"
        transform={t.upperBone}
        d={`M-8.5 0H8.5L7.5 ${ARM.upper}H-7.5Z`}
        fill={SKIN}
      />
      <circle r="8.5" fill={SKIN} />
    </g>
  );
}

export function WifeBody({ at }: PartProps) {
  const t = at.transform;
  const d = at.d;
  return (
    <g data-rig="body" transform={t.body}>
      <FarArm at={at} />
      <path
        data-rig="hairBack"
        transform={t.hairBack}
        d={HEAD.hairBack}
        fill={HAIR_DEEP}
      />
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
        <g
          style={{ mixBlendMode: "multiply" }}
          opacity="0.55"
          stroke="var(--hero-skin-shade)"
          strokeWidth="1.3"
          strokeLinecap="round"
        >
          {COLLAR.map((bone) => (
            <path key={bone} d={bone} />
          ))}
        </g>
        <path data-rig="top" d={d.top} fill="var(--hero-wife-top)" />
      </g>
      <g data-rig="head" transform={t.head}>
        <Head at={at} />
      </g>
    </g>
  );
}

// Only her features move inside her head: they slide with her gaze and as
// she turns it, her lids close on a blink, and her lips are redrawn as she
// smiles.
function Head({ at }: PartProps) {
  const t = at.transform;
  return (
    <>
      <path d={HEAD.face} fill={SKIN} />
      {HEAD.ears.map((ear) => (
        <path key={ear} d={ear} fill={SKIN} />
      ))}
      <g style={{ mixBlendMode: "multiply" }} fill="var(--hero-skin-shade)">
        {HEAD.earShades.map((shade) => (
          <path key={shade} d={shade} opacity="0.5" />
        ))}
        <g data-rig="cheeks" transform={t.cheeks}>
          {HEAD.blush.map((cx) => (
            <ellipse
              key={cx}
              cx={cx}
              cy="13"
              rx="5.5"
              ry="3.2"
              opacity="0.26"
            />
          ))}
        </g>
      </g>
      <g data-rig="features" transform={t.features}>
        {HEAD.brows.map((brow) => (
          <path key={brow} d={brow} fill={HAIR_DEEP} />
        ))}
        <g data-rig="eyes" transform={t.eyes}>
          {HEAD.eyes.map((cx) => (
            <g key={cx} transform={`translate(${cx} ${HEAD.eyeY})`}>
              <ellipse rx="5.6" ry="4.2" fill="var(--hero-pale)" />
              <circle cy="-0.3" r="3.6" fill="var(--hero-wife-iris)" />
              <circle cy="-0.3" r="1.7" fill="var(--hero-wife-pupil)" />
              <circle cx="1.2" cy="-1.5" r="0.8" fill="var(--hero-pale)" />
            </g>
          ))}
          <g stroke={HAIR_DEEP} strokeWidth="1.5" strokeLinecap="round">
            {HEAD.lids.map((lid) => (
              <path key={lid} d={lid} />
            ))}
          </g>
        </g>
        <path
          d={HEAD.nose}
          stroke="var(--hero-wife-nose)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-rig="lipUpper"
          d={at.d.lipUpper}
          fill="var(--hero-wife-lip)"
        />
        <path
          data-rig="lipLower"
          d={at.d.lipLower}
          fill="var(--hero-wife-lip-light)"
        />
      </g>
      {HEAD.hair.map((shape) => (
        <path key={shape} d={shape} fill={HAIR} />
      ))}
      {HEAD.hairLight.map((plane) => (
        <path key={plane} d={plane} fill="var(--hero-wife-hair-light)" />
      ))}
      {HEAD.studs.map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="9.5"
          r="1.8"
          fill="var(--hero-wife-stud)"
        />
      ))}
    </>
  );
}

type ArmProps = PartProps & {
  /** The cup she takes away, and the design of the one she brings. */
  mug: {
    taken: Pick<React.ComponentProps<typeof MugArt>, "design" | "state">;
    fresh: number;
  };
};

const BEHIND_DESK_ID = "hero-wife-arm-behind-desk";

// Her working arm is in the layer in front of the desk, with the cup. Until
// her hand is on the cup it is cut off at the desk's top, as her body is.
export function WifeArm({ at, mug }: ArmProps) {
  const t = at.transform;
  return (
    <>
      <g data-rig="stage" transform={t.stage}>
        <g data-rig="mug" transform={t.mug} display={at.display.mug}>
          <MugArt {...mug.taken} />
        </g>
        <g data-rig="mugFresh" transform={t.mugFresh}>
          <MugArt design={mug.fresh} state="full" steam={t.steam} />
        </g>
      </g>
      <clipPath id={BEHIND_DESK_ID}>
        <rect
          x={-STAGE.width}
          y={-STAGE.height}
          width={3 * STAGE.width}
          height={STAGE.height + STAGE.deskTop + 1}
        />
      </clipPath>
      <g data-rig="armDepth" clipPath={at.clipPath.armDepth}>
        <g data-rig="armRoot" transform={t.armRoot}>
          <WorkingArm at={at} />
        </g>
      </g>
    </>
  );
}
