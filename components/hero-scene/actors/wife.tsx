import { MugArt } from "../mug";
import { ARM, FIST, type RigAttributes } from "./wife-rig";

// She is drawn around the base of her neck and stands behind the desk, so the
// body goes in backstage and the reaching arm, with whatever it holds, goes
// downstage. Each `data-rig` part is moved by poseRig; `at` gives the pose
// the parts are first drawn in. The side drawn at -x is the outside of the
// desk: her ear is tucked there and that arm does the work.
//
// She is drawn twice: square on, for when she is at the desk, and
// three-quarters on facing +x, for walking, which is flipped to walk the
// other way. Each arm is there twice as well, in front of her and behind,
// because the one on her far side as she walks belongs behind her.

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
                height={0.6 * length + 4}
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
  return (
    <g data-rig="body" transform={t.body}>
      <FarArm at={at} behind />
      <g data-rig="armBehind" display={at.display.armBehind}>
        <WorkingArm at={at} behind />
      </g>
      <g
        data-rig="frontBody"
        transform={t.frontBody}
        display={at.display.frontBody}
      >
        <g data-rig="hairBack" transform={t.hairBack}>
          <path
            d="M-38 -12C-42 -48 -22 -60 2 -60C29 -60 45 -44 41 -12C42 -2 54 4 54 17C54 28 44 32 46 43C48 54 58 58 55 70C52 82 38 90 27 86C19 84 14 79 12 72L-12 72C-14 79 -19 84 -27 86C-38 90 -52 82 -55 70C-58 58 -48 54 -46 43C-44 32 -54 28 -54 17C-54 4 -39 -2 -38 -12Z"
            fill="var(--hero-wife-hair)"
          />
          <path d="M-13 40H13L12 74H-12Z" fill="var(--hero-wife-hair-deep)" />
        </g>
        <g data-rig="neck" transform={t.neck}>
          <path d="M-13 -30H13L15 0H-15Z" fill="var(--hero-wife-skin)" />
          <g style={{ mixBlendMode: "multiply" }} opacity="0.5">
            <path
              d="M-13 -24H13L14 -8C4 0 -6 -2 -14 -12Z"
              fill="var(--hero-skin-shade)"
            />
          </g>
        </g>
        {/* Bare shoulders, then the top with its armholes curving over them.
          The top runs on well past the desk; the slot clips it there. */}
        <g data-rig="torso" transform={t.torso}>
          <path
            d="M-18 -2C-36 1 -54 6 -61 17C-65 25 -65 38 -60 46L60 46C65 38 65 25 61 17C54 6 36 1 18 -2Z"
            fill="var(--hero-wife-skin)"
          />
          <path
            d="M-17 -3C-10 10 10 10 17 -3C25 -2 32 0 38 3C38 22 43 36 54 46C57 70 58 92 55 112C53 134 60 152 62 172V260H-62V172C-60 152 -53 134 -55 112C-58 92 -57 70 -54 46C-43 36 -38 22 -38 3C-32 0 -25 -2 -17 -3Z"
            fill="var(--hero-wife-top)"
          />
        </g>
      </g>
      {/* Three-quarters on: the back of her hair, then her neck and top with
          the near shoulder bare and the far one behind her chest. */}
      <g
        data-rig="turnedBody"
        transform={t.turnedBody}
        display={at.display.turnedBody}
      >
        <g data-rig="turnedHairBack" transform={t.turnedHairBack}>
          <path
            d="M-24 -58C-48 -54 -55 -26 -47 -3C-43 9 -59 15 -58 31C-57 44 -45 46 -48 59C-51 71 -62 74 -57 86C-52 96 -35 97 -25 90C-16 84 -10 77 -8 68L8 62L12 20L2 -42Z"
            fill={HAIR}
          />
          <path
            d="M29 -28C41 -18 35 -4 40 8C45 22 35 31 39 44C42 56 48 62 43 75C39 85 28 87 22 80C18 72 23 60 21 50L19 8Z"
            fill={HAIR}
          />
          <path
            d="M-45 22C-52 33 -45 44 -47 55C-49 66 -43 74 -36 82C-46 76 -54 66 -52 55C-50 44 -54 33 -45 22Z"
            fill={HAIR_LIGHT}
          />
          <path
            d="M36 14C41 25 36 33 38 43C40 53 43 61 37 72C44 63 46 53 43 43C40 33 42 25 36 14Z"
            fill={HAIR_LIGHT}
          />
        </g>
        <g data-rig="turnedNeck" transform={t.turnedNeck}>
          <path d="M-11 -30H13L16 0H-13Z" fill={SKIN} />
          <g style={{ mixBlendMode: "multiply" }} opacity="0.5">
            <path
              d="M-11 -24H13L15 -8C6 0 -4 -2 -12 -12Z"
              fill="var(--hero-skin-shade)"
            />
          </g>
        </g>
        <g data-rig="turnedTorso" transform={t.turnedTorso}>
          <path
            d="M-14 -2C-28 0 -42 6 -46 18C-48 26 -47 38 -43 46L36 46C41 36 40 22 34 12C28 4 20 0 14 -2Z"
            fill={SKIN}
          />
          <path
            d="M-13 -3C-6 9 12 10 17 -2C22 -1 27 1 31 5C33 20 37 34 43 46C47 56 48 66 45 76C42 90 36 100 35 112C34 130 40 150 43 172V260H-46V172C-44 150 -38 132 -39 112C-40 92 -42 70 -40 46C-32 36 -28 22 -28 3C-23 0 -18 -2 -13 -3Z"
            fill="var(--hero-wife-top)"
          />
        </g>
      </g>
      <FarArm at={at} />
      <g
        data-rig="frontHead"
        transform={t.frontHead}
        display={at.display.frontHead}
      >
        <g data-rig="head" transform={t.head}>
          <path
            d="M-31 -8C-31 -38 -18 -46 0 -46C18 -46 31 -38 31 -8C31 16 18 43 0 43C-18 43 -31 16 -31 -8Z"
            fill="var(--hero-wife-skin)"
          />
          <path
            d="M-30 -5C-35 -8 -38 0 -36 7C-35 12 -31 14 -29 11Z"
            fill="var(--hero-wife-skin)"
          />
          {/* One mass swept across the forehead from the tucked side. */}
          <path
            d="M-31 0C-37 -32 -22 -56 3 -56C28 -56 42 -40 38 -10C37 -4 35 -3 33 -4C31 -10 28 -14 23 -17C12 -23 -2 -32 -17 -33C-24 -30 -30 -16 -31 0Z"
            fill="var(--hero-wife-hair)"
          />
          <g data-rig="features" transform={t.features}>
            <path
              d="M-20.5 -10.4C-17 -13.2 -11 -13.2 -7.5 -10.6C-11 -11.7 -17 -11.7 -20.5 -10.4Z"
              fill="var(--hero-wife-hair)"
            />
            <path
              d="M20.5 -10.4C17 -13.2 11 -13.2 7.5 -10.6C11 -11.7 17 -11.7 20.5 -10.4Z"
              fill="var(--hero-wife-hair)"
            />
            <g data-rig="eyes" transform={t.eyes}>
              <circle cx="-13.2" cy="-1.5" r="2.6" fill="var(--hero-eye)" />
              <circle cx="13.2" cy="-1.5" r="2.6" fill="var(--hero-eye)" />
            </g>
            <g style={{ mixBlendMode: "multiply" }}>
              <path
                data-rig="mouth"
                d={at.d.mouth}
                fill="var(--hero-skin-shade)"
              />
            </g>
          </g>
          {/* What falls in front of her: a lock over the far shoulder and one
            inside the near shoulder, clear of the arm. */}
          <g data-rig="locks" transform={t.locks}>
            <path
              d="M30 -10C35 2 29 13 33 24C37 35 29 43 31 53C33 63 28 73 21 81C30 90 48 88 55 72C58 60 48 54 46 43C44 32 54 28 54 17C54 4 42 -2 41 -12C38 -22 32 -18 30 -10Z"
              fill="var(--hero-wife-hair)"
            />
            <path
              d="M-31 34C-36 42 -30 50 -33 59C-36 68 -30 76 -24 82C-20 88 -10 84 -12 77C-18 70 -20 62 -18 54C-16 46 -20 40 -20 34Z"
              fill="var(--hero-wife-hair)"
            />
            <path
              d="M40 0C46 10 42 20 40 29C38 38 44 45 43 54C42 62 38 70 32 78C41 72 47 63 46 54C45 45 41 38 43 29C45 20 46 10 40 0Z"
              fill="var(--hero-wife-hair-light)"
            />
            <path
              d="M-27 40C-31 48 -25 54 -28 62C-30 69 -26 75 -21 80C-28 75 -33 69 -31 62C-29 54 -33 48 -27 40Z"
              fill="var(--hero-wife-hair-light)"
            />
          </g>
          <circle
            cx="-34.5"
            cy="16.5"
            r="4.4"
            stroke="var(--hero-wife-gold)"
            strokeWidth="1.6"
          />
        </g>
      </g>
      {/* Her head three-quarters on: face, the ear her hair is tucked behind
          with its hoop, the hair swept back over it, and what falls forward
          of her shoulder. */}
      <g
        data-rig="turnedHead"
        transform={t.turnedHead}
        display={at.display.turnedHead}
      >
        <path
          d="M-20 -30C-8 -46 16 -47 25 -36C30 -29 31.5 -19 30.5 -11C30 -7 29 -5 29.5 -2C31 2 34.5 5 34 8.5C33.5 10.5 30.5 11 30 13C29.8 16 30.5 18 30 21C29.5 27 27 34 21 39C15 44 5 44 -3 38C-12 31 -20 22 -23 10C-26 -2 -26 -18 -20 -30Z"
          fill={SKIN}
        />
        <path
          d="M-19 -7C-25 -10 -29 -2 -27 6C-26 11 -22 13 -19 10Z"
          fill="var(--hero-wife-skin)"
        />
        <g style={{ mixBlendMode: "multiply" }} opacity="0.35">
          <path
            d="M-21 -3C-25 -4 -26 1 -25 5C-24 8 -22 9 -20 7Z"
            fill="var(--hero-skin-shade)"
          />
        </g>
        <path
          d="M-21 -4C-36 -6 -50 -30 -38 -48C-26 -62 8 -62 24 -52C34 -45 36 -34 32 -24C26 -30 18 -33 10 -31C-2 -28 -10 -20 -15 -10C-17 -6 -18 -4 -21 -4Z"
          fill={HAIR}
        />
        <g data-rig="turnedFeatures" transform={t.turnedFeatures}>
          <path
            d="M0 -10.4C3.5 -13.2 9.5 -13.2 13.5 -10.8C9.5 -11.9 3.5 -11.7 0 -10.4Z"
            fill={HAIR}
          />
          <path
            d="M19 -10.9C21.5 -13 25.5 -13 28 -11C25.5 -11.9 21.5 -11.9 19 -10.9Z"
            fill={HAIR}
          />
          <g data-rig="turnedEyes" transform={t.turnedEyes}>
            <circle cx="7" cy="-1.5" r="2.6" fill="var(--hero-eye)" />
            <ellipse
              cx="23.5"
              cy="-1.5"
              rx="2.1"
              ry="2.6"
              fill="var(--hero-eye)"
            />
          </g>
          <g style={{ mixBlendMode: "multiply" }}>
            <path
              data-rig="turnedMouth"
              d={at.d.turnedMouth}
              fill="var(--hero-skin-shade)"
            />
          </g>
        </g>
        <g data-rig="turnedLocks" transform={t.turnedLocks}>
          <path
            d="M-22 2C-33 12 -27 26 -31 39C-35 52 -27 62 -31 74C-32 83 -26 89 -19 86C-13 82 -15 72 -14 62C-12 50 -17 40 -15 28C-14 18 -16 10 -19 6Z"
            fill={HAIR}
          />
          <path
            d="M-25 20C-29 30 -24 38 -27 48C-29 57 -25 66 -22 74C-28 66 -33 57 -31 48C-29 38 -31 30 -25 20Z"
            fill={HAIR_LIGHT}
          />
        </g>
        <circle
          cx="-24"
          cy="15.5"
          r="4.4"
          stroke="var(--hero-wife-gold)"
          strokeWidth="1.6"
        />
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
