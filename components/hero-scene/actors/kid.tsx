import type { KidAttributes, KidSpec } from "./kid-rig";

// One of the boys, drawn around the base of his neck, facing the way he
// runs: +x. Each `data-rig` part is moved by the rig; `at` gives the pose the
// parts are first drawn in. He has Jeff's hair and skin, so those come from
// Jeff's own variables.

/** His shirt runs on well past the desk; the slot clips it there. */
const TORSO = 150;

type KidProps = {
  spec: KidSpec;
  at: KidAttributes;
};

type ArmProps = {
  rig: "Lead" | "Trail";
  spec: KidSpec;
  at: KidAttributes;
};

function Arm({ rig, spec, at }: ArmProps) {
  const { arm, hand } = at.figure;
  const w = arm.width;
  const sleeve = arm.upper * 0.55;
  return (
    <g data-rig={`arm${rig}`} transform={at.transform[`arm${rig}`]}>
      <g data-rig={`fore${rig}`} transform={at.transform[`fore${rig}`]}>
        <path
          d={`M${-w + 1} 0H${w - 1}L${w - 2.5} ${arm.fore}H${-w + 2.5}Z`}
          fill="var(--hero-skin)"
        />
        <circle cy={arm.fore + hand * 0.5} r={hand} fill="var(--hero-skin)" />
        <circle r={w - 1} fill="var(--hero-skin)" />
      </g>
      <path
        d={`M${-w} 0H${w}L${w - 0.5} ${arm.upper}H${-w + 0.5}Z`}
        fill="var(--hero-skin)"
      />
      <path
        d={`M${-w - 1} 0H${w + 1}L${w + 0.5} ${sleeve}H${-w - 0.5}Z`}
        fill={spec.top}
      />
      <circle r={w + 1} fill={spec.top} />
    </g>
  );
}

export function Kid({ spec, at }: KidProps) {
  const t = at.transform;
  const { chest: s } = at.figure;
  return (
    <g data-rig="body" transform={t.body}>
      <Arm rig="Trail" spec={spec} at={at} />
      <path d="M-8 -12H8L9 4H-9Z" fill="var(--hero-skin)" />
      <g style={{ mixBlendMode: "multiply" }} opacity="0.5">
        <path
          d="M-8 -10H8L8.5 -1C3 3 -4 2 -8.5 -4Z"
          fill="var(--hero-skin-shade)"
        />
      </g>
      <path
        d={`M-10 -3C-4 5 4 5 10 -3C${s * 0.55} -3 ${s - 3} 0 ${s} 11L${s - 2} ${TORSO}H${-s + 2}L${-s} 11C${-s + 3} 0 ${-s * 0.55} -3 -10 -3Z`}
        fill={spec.top}
      />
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
          <g style={{ mixBlendMode: "multiply" }}>
            <path
              d="M-8.5 13.500C-3 15 3 15 8.5 13.500C8 20 4 23.5 0 23.500C-4 23.5 -8 20 -8.5 13.500Z"
              fill="var(--hero-skin-shade)"
            />
          </g>
        </g>
      </g>
      <Arm rig="Lead" spec={spec} at={at} />
    </g>
  );
}
