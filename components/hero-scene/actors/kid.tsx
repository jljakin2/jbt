import type { KidAttributes, KidSpec } from "./kid-rig";

// One of the boys, drawn around the base of his neck, facing the way he
// runs: +x. Each `data-rig` part is moved by the rig; `at` gives the pose the
// parts are first drawn in. He has Jeff's hair and skin, so those come from
// Jeff's own variables.

/** His shirt runs on well past the desk; the slot clips it there. */
const TORSO = 190;

type KidProps = {
  spec: KidSpec;
  at: KidAttributes;
};

type ArmProps = {
  rig: "Lead" | "Trail";
  spec: KidSpec;
  at: KidAttributes;
};

// An arm hangs from the shoulder it is drawn at: a short sleeve with the
// arm coming out of it, bent at the elbow, and a fist.
function Arm({ rig, spec, at }: ArmProps) {
  const { arm, hand } = at.figure;
  const w = arm.width;
  const cuff = arm.upper * 0.44;
  return (
    <g data-rig={`arm${rig}`} transform={at.transform[`arm${rig}`]}>
      <g strokeLinecap="round" stroke="var(--hero-skin)">
        <g data-rig={`fore${rig}`} transform={at.transform[`fore${rig}`]}>
          <path d={`M0 0V${arm.fore}`} strokeWidth={w - 3} />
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
    </g>
  );
}

export function Kid({ spec, at }: KidProps) {
  const t = at.transform;
  const { shoulder: s, neck, grown } = at.figure;
  // Half the width of his neck, and how far down his shoulders slope.
  const k = 8 + 3 * grown;
  const drop = s * 0.3 + 3;
  return (
    <g data-rig="body" transform={t.body}>
      <Arm rig="Lead" spec={spec} at={at} />
      {/* His T-shirt: a round collar, shoulders that slope away from it,
          the far one narrower, and a chest that is fuller in front. */}
      <path
        d={`M${-k - 2} -2C${-k + 2} 6 ${k - 2} 6 ${k + 2} -2C${s * 0.5} 0 ${s * 0.8} ${drop * 0.4} ${s * 0.86} ${drop + 3}C${s * 0.96} ${drop + 26} ${s * 0.84} 70 ${s * 0.8} ${TORSO}H${-s * 0.8}C${-s * 0.84} 70 ${-s * 1.04} ${drop + 30} ${-s} ${drop + 4}C${-s} ${drop * 0.3} ${-s * 0.55} 0 ${-k - 2} -2Z`}
        fill={spec.top}
      />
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
        <g data-rig="features" transform={t.features}>
          <path
            d="M-18 -4.500C-15.5 -7.2 -11 -7.6 -7 -5.700C-10.5 -6 -14.5 -5.6 -18 -4.500Z"
            fill="var(--hero-hair)"
          />
          <path
            d="M18 -4.500C15.5 -7.2 11 -7.6 7 -5.700C10.5 -6 14.5 -5.6 18 -4.500Z"
            fill="var(--hero-hair)"
          />
          <g data-rig="eyes" transform={t.eyes}>
            <circle cx="-12.5" cy="3" r="2.9" fill="var(--hero-eye)" />
            <circle cx="12.5" cy="3" r="2.9" fill="var(--hero-eye)" />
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
      <Arm rig="Trail" spec={spec} at={at} />
    </g>
  );
}
