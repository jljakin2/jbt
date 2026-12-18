import { MugArt } from "../mug";
import { ARM, FIST, type RigAttributes } from "./wife-rig";

// She is drawn around the base of her neck and stands behind the desk, so the
// body goes in midstage and the reaching arm, with whatever it holds, goes
// downstage. Each `data-rig` part is moved by poseRig; `at` gives the pose
// the parts are first drawn in. The side drawn at -x is the outside of the
// desk: her ear is tucked there and that arm does the work.

type PartProps = { at: RigAttributes };

const FINGERS = [
  { x: -10.8, length: 21 },
  { x: -5.4, length: 23 },
  { x: 0, length: 22 },
  { x: 5.4, length: 18 },
];

export function WifeBody({ at }: PartProps) {
  const t = at.transform;
  return (
    <g data-rig="body" transform={t.body}>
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
      {/* Her other arm, at her side: it stays behind Jeff and the desk. */}
      <g data-rig="farUpper" transform={t.farUpper}>
        <g data-rig="farFore" transform={t.farFore}>
          <path
            d={`M-8.5 0H8.5L7 ${ARM.fore}H-7Z`}
            fill="var(--hero-wife-skin)"
          />
          <g transform={`translate(0 ${ARM.fore})`}>
            <path
              d={`M-7 0L-11 ${FIST}H11L7 0Z`}
              fill="var(--hero-wife-skin)"
            />
            <circle r="7" fill="var(--hero-wife-skin)" />
            {FINGERS.map(({ x, length }) => (
              <rect
                key={x}
                x={x}
                y={FIST - 2}
                width="5.4"
                height={0.6 * length + 4}
                rx="2.7"
                fill="var(--hero-wife-skin)"
              />
            ))}
            <circle cy={FIST} r="11" fill="var(--hero-wife-skin)" />
          </g>
          <circle r="8.5" fill="var(--hero-wife-skin)" />
        </g>
        <path
          d={`M-10 0H10L8.5 ${ARM.upper}H-8.5Z`}
          fill="var(--hero-wife-skin)"
        />
        <circle r="10" fill="var(--hero-wife-skin)" />
      </g>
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
  );
}

type ArmProps = PartProps & {
  /** The cup in her hand, which only shows while she is holding it. */
  mug: Pick<React.ComponentProps<typeof MugArt>, "design" | "state">;
};

export function WifeArm({ at, mug }: ArmProps) {
  const t = at.transform;
  const { upper, fore } = ARM;
  return (
    <>
      <g data-rig="stage" transform={t.stage}>
        <g data-rig="mug" transform={t.mug} opacity={at.opacity.mug}>
          <MugArt {...mug} />
        </g>
      </g>
      <g data-rig="armRoot" transform={t.armRoot}>
        <g data-rig="upper" transform={t.upper}>
          <g data-rig="fore" transform={t.fore}>
            <path
              d={`M-8.5 0H8.5L7 ${fore}H-7Z`}
              fill="var(--hero-wife-skin)"
            />
            {/* The hand: a fist seen side-on, its middle FIST past the wrist. */}
            <g transform={`translate(0 ${fore})`}>
              <path
                d={`M-7 0L-11 ${FIST}H11L7 0Z`}
                fill="var(--hero-wife-skin)"
              />
              <circle r="7" fill="var(--hero-wife-skin)" />
              <g data-rig="fingers" transform={t.fingers}>
                {FINGERS.map(({ x, length }) => (
                  <rect
                    key={x}
                    x={x}
                    y={FIST + 2}
                    width="5.4"
                    height={length}
                    rx="2.7"
                    fill="var(--hero-wife-skin)"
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
                fill="var(--hero-wife-skin)"
              />
              <circle cy={FIST} r="11" fill="var(--hero-wife-skin)" />
            </g>
            <circle r="8.5" fill="var(--hero-wife-skin)" />
          </g>
          <path
            d={`M-10 0H10L8.5 ${upper}H-8.5Z`}
            fill="var(--hero-wife-skin)"
          />
          <circle r="10" fill="var(--hero-wife-skin)" />
        </g>
      </g>
    </>
  );
}
