import type { KidAttributes, KidSpec } from "./kid-rig";

// One of the boys, drawn around the base of his neck, facing the way he
// runs: +x. Each `data-rig` part is moved by the rig; `at` gives the pose the
// parts are first drawn in. He has Jeff's hair and skin, so those come from
// Jeff's own variables.

/** His shirt runs on well past the desk; the slot clips it there. */
const TORSO = 190;

// The dinosaur suit's green is the one colour on the stage that is not in
// its palette: nothing else in the room is green.
const DINO = "#6aa84f";
const DINO_SPIKE = "var(--hero-mug-gold)";
const NOODLE = "var(--hero-mug)";

type KidProps = {
  spec: KidSpec;
  at: KidAttributes;
};

type ArmProps = {
  rig: "Lead" | "Trail";
  spec: KidSpec;
  at: KidAttributes;
  /** What his fist is closed on. */
  holding?: React.ReactNode;
};

// An arm hangs from the shoulder it is drawn at: a short sleeve with the
// arm coming out of it, bent at the elbow, and a fist.
function Arm({ rig, spec, at, holding }: ArmProps) {
  const { arm, hand } = at.figure;
  const w = arm.width;
  const cuff = arm.upper * 0.44;
  const suit = spec.costume && {
    "data-costume": true,
    display: at.dressed ? undefined : "none",
    stroke: DINO,
    strokeLinecap: "round" as const,
  };
  return (
    <g data-rig={`arm${rig}`} transform={at.transform[`arm${rig}`]}>
      <g strokeLinecap="round" stroke="var(--hero-skin)">
        <g data-rig={`fore${rig}`} transform={at.transform[`fore${rig}`]}>
          <path d={`M0 0V${arm.fore}`} strokeWidth={w - 3} />
          {suit && (
            <path d={`M0 0V${arm.fore - 5}`} {...suit} strokeWidth={w + 2} />
          )}
          {holding}
          <circle
            cy={arm.fore + hand * 0.45}
            r={hand}
            fill="var(--hero-skin)"
            stroke="none"
          />
        </g>
        <path d={`M0 ${cuff - 4}V${arm.upper}`} strokeWidth={w} />
      </g>
      <path
        d={`M${-w / 2 - 2.5} 0L${-w / 2 - 4} ${cuff}H${w / 2 + 4}L${w / 2 + 2.5} 0Z`}
        fill={spec.top}
      />
      <circle r={w / 2 + 2.5} fill={spec.top} />
      <g style={{ mixBlendMode: "multiply" }} opacity="0.35">
        <path
          d={`M${-w / 2 - 4} ${cuff}H${w / 2 + 4}L${w / 2 + 3.6} ${cuff - 4}H${-w / 2 - 3.6}Z`}
          fill={spec.top}
        />
      </g>
      {suit && <path d={`M0 0V${arm.upper}`} {...suit} strokeWidth={w + 9} />}
    </g>
  );
}

export function Kid({ spec, at }: KidProps) {
  const t = at.transform;
  const { shoulder: s, neck, grown } = at.figure;
  // Half the width of his neck, and how far down his shoulders slope.
  const k = 8 + 3 * grown;
  const drop = s * 0.3 + 3;
  const shirt = `M${-k - 2} -2C${-k + 2} 6 ${k - 2} 6 ${k + 2} -2C${s * 0.5} 0 ${s * 0.8} ${drop * 0.4} ${s * 0.86} ${drop + 3}C${s * 0.96} ${drop + 26} ${s * 0.84} 70 ${s * 0.8} ${TORSO}H${-s * 0.8}C${-s * 0.84} 70 ${-s * 1.04} ${drop + 30} ${-s} ${drop + 4}C${-s} ${drop * 0.3} ${-s * 0.55} 0 ${-k - 2} -2Z`;
  const costume = spec.costume && {
    "data-costume": true,
    display: at.dressed ? undefined : "none",
  };
  return (
    <g data-rig="body" transform={t.body}>
      {costume && (
        <g {...costume}>
          {/* A stub of a tail that sticks up behind him. */}
          <g data-rig="tail" transform={t.tail}>
            <path d="M-45 -2L-58 4L-48 12Z" fill={DINO_SPIKE} />
            <path
              d="M0 52C-34 54 -53 32 -50 -16C-42 5 -31 13 0 18Z"
              fill={DINO}
            />
          </g>
        </g>
      )}
      <Arm rig="Lead" spec={spec} at={at} />
      {/* His T-shirt: a round collar, shoulders that slope away from it,
          the far one narrower, and a chest that is fuller in front. */}
      <path d={shirt} fill={spec.top} />
      <path
        d={`M${-k} ${-neck - 8}H${k}V1C${k - 4} 6 ${-k + 4} 6 ${-k} 1Z`}
        fill="var(--hero-skin)"
      />
      <g style={{ mixBlendMode: "multiply" }} opacity="0.5">
        <path
          d={`M${-k} ${-neck - 8}H${k}V${-neck + 3}C${k * 0.4} ${-neck + 8} ${-k * 0.5} ${-neck + 7} ${-k} ${-neck + 1}Z`}
          fill="var(--hero-skin-shade)"
        />
      </g>
      {costume && <path d={shirt} fill={DINO} {...costume} />}
      <g data-rig="head" transform={t.head}>
        {/* The ear on the side he is running away from. */}
        <path
          d="M-26.5 -4C-32 -8 -36 0 -34 7C-33 12 -28 13 -26 9Z"
          fill="var(--hero-skin)"
        />
        <g style={{ mixBlendMode: "multiply" }} opacity="0.57">
          <path
            d="M-26.5 -4C-32 -8 -36 0 -34 7C-33 12 -28 13 -26 9Z"
            fill="var(--hero-skin-shade)"
          />
        </g>
        <path
          d="M-28 -2C-28 -24 -16 -31 0 -31C16 -31 28 -24 28 -2C28 18 15 31 0 31C-15 31 -28 18 -28 -2Z"
          fill="var(--hero-skin)"
        />
        {/* Jeff's hair: a dark mass with the lighter sweep across the front. */}
        <path
          d="M-29 5C-34 -16 -30 -31 -15 -36C0 -41 19 -38 27 -27C32 -20 31 -8 29 3C28 -5 25 -11 20 -14C8 -18 -10 -18 -21 -12C-26 -8 -28 -1 -29 5Z"
          fill="var(--hero-hair)"
        />
        <path
          d="M-23 -10C-22 -28 8 -40 27 -20C17 -20 8 -17 1 -11C-7 -17 -16 -15 -23 -10Z"
          fill="var(--hero-hair-light)"
        />
        {costume && (
          <g {...costume}>
            {/* The hood: a row of spikes over the top and down the back,
                and the dinosaur's top jaw out over his forehead, so that
                he looks out of its mouth. */}
            <path
              d="M1 -45L9 -61L16 -44ZM-16 -44L-10 -61L-1 -46ZM-31 -34L-33 -53L-18 -43ZM-39 -15L-51 -31L-32 -30ZM-39 4L-53 -6L-38 -13Z"
              fill={DINO_SPIKE}
            />
            <path
              fillRule="evenodd"
              d="M-38 6C-42 -22 -30 -46 -4 -47C8 -48 20 -45 28 -40C40 -40 50 -33 49 -24C48 -17 40 -15 30 -15C33 -6 34 6 31 18C27 32 14 38 2 38C-16 38 -34 28 -38 6ZM-16 6C-16 19 -6 28 5 28C16 28 26 19 26 6C26 -8 16 -16 5 -16C-6 -16 -16 -8 -16 6Z"
              fill={DINO}
            />
            <path
              d="M-9 -12.5L-5.5 -17H47L43.5 -11L40 -16L36.5 -11L33 -16L29.5 -11L26 -15L22.5 -10L19 -15L15.5 -10L12 -15L8.5 -10L5 -15L1.5 -10L-2 -15L-5.5 -10Z"
              fill="var(--hero-white)"
            />
            <circle cx="15" cy="-31" r="5.5" fill="var(--hero-white)" />
            <circle cx="16.5" cy="-30.5" r="2.6" fill="var(--hero-ink)" />
            <circle cx="42" cy="-30" r="1.6" fill="var(--hero-ink)" />
          </g>
        )}
        <g data-rig="features" transform={t.features}>
          {/* Round cheeks, pinker the younger he is. */}
          <g style={{ mixBlendMode: "multiply" }} opacity={0.55 - 0.2 * grown}>
            <ellipse
              cx="-14"
              cy="12"
              rx="5.5"
              ry="4"
              fill="var(--hero-skin-shade)"
            />
            <ellipse
              cx="14"
              cy="12"
              rx="5.5"
              ry="4"
              fill="var(--hero-skin-shade)"
            />
          </g>
          <g data-rig="brows" transform={t.brows}>
            <path
              d="M-18 -4.500C-15.5 -7.2 -11 -7.6 -7 -5.700C-10.5 -6 -14.5 -5.6 -18 -4.500Z"
              fill="var(--hero-hair)"
            />
            <path
              d="M18 -4.500C15.5 -7.2 11 -7.6 7 -5.700C10.5 -6 14.5 -5.6 18 -4.500Z"
              fill="var(--hero-hair)"
            />
          </g>
          <g data-rig="eyes" transform={t.eyes}>
            <circle
              cx="-12.5"
              cy="3"
              r={3.4 - 0.5 * grown}
              fill="var(--hero-eye)"
            />
            <circle
              cx="12.5"
              cy="3"
              r={3.4 - 0.5 * grown}
              fill="var(--hero-eye)"
            />
          </g>
          <g
            data-rig="mouth"
            transform={t.mouth}
            style={{ mixBlendMode: "multiply" }}
          >
            <path
              d="M-8.5 13.500C-3 15 3 15 8.5 13.500C8 20 4 23.5 0 23.500C-4 23.5 -8 20 -8.5 13.500Z"
              fill="var(--hero-skin-shade)"
            />
          </g>
        </g>
      </g>
      <Arm
        rig="Trail"
        spec={spec}
        at={at}
        holding={
          costume && (
            <path
              data-rig="noodle"
              d={at.noodle}
              stroke={NOODLE}
              strokeWidth="11"
              strokeLinecap="round"
              {...costume}
            />
          )
        }
      />
    </g>
  );
}
