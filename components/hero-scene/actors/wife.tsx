import { MugArt } from "../mug";
import { ARM, FIST, type RigAttributes } from "./wife-rig";
import { COLLAR, SQUARE, TURNED, type HeadArt } from "./wife-shapes";

// She is drawn around the base of her neck and stands behind the desk, so the
// body goes in backstage and the reaching arm, with whatever it holds, goes
// downstage. Each `data-rig` part is moved by poseRig; `at` gives the pose
// the parts are first drawn in. The side drawn at -x is the outside of the
// desk: her ear is tucked there and that arm does the work.
//
// Her drawing is in wife-shapes. Her head is there twice, square on for the
// desk and three-quarters on for walking, and the rig shows one or the
// other; her neck, shoulders and top are redrawn from the one view to the
// other as she turns. Her other arm is always behind her, so no part of her
// changes depth.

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
        <path d={`M-7.5 0H7.5L6.5 ${ARM.fore}H-6.5Z`} fill={SKIN} />
        {/* The hand: a fist seen side-on, its middle FIST past the wrist. */}
        <g transform={`translate(0 ${ARM.fore})`}>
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
      <path d={`M-8.5 0H8.5L7.5 ${ARM.upper}H-7.5Z`} fill={SKIN} />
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
      <g data-rig="hairBack" transform={t.hairBack}>
        <path
          data-rig="hairBackSquare"
          d={SQUARE.hairBack}
          fill={HAIR_DEEP}
          display={at.display.hairBackSquare}
        />
        <g
          data-rig="hairBackTurned"
          transform={t.hairBackTurned}
          display={at.display.hairBackTurned}
        >
          <path d={TURNED.hairBack} fill={HAIR_DEEP} />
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
        <g
          data-rig="collar"
          display={at.display.collar}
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
        <g data-rig="headSquare" display={at.display.headSquare}>
          <Head art={SQUARE} view="Square" at={at} />
        </g>
        <g
          data-rig="headTurned"
          transform={t.headTurned}
          display={at.display.headTurned}
        >
          <Head art={TURNED} view="Turned" at={at} />
        </g>
      </g>
    </g>
  );
}

// One drawing of her head. Only her features move inside it: they slide
// with her gaze, her lids close on a blink, and her lips are redrawn as she
// smiles.
function Head({
  art,
  view,
  at,
}: PartProps & { art: HeadArt; view: "Square" | "Turned" }) {
  const t = at.transform;
  const d = at.d;
  return (
    <>
      <path d={art.face} fill={SKIN} />
      <path d={art.ear} fill={SKIN} />
      <g style={{ mixBlendMode: "multiply" }} fill="var(--hero-skin-shade)">
        <path d={art.earShade} opacity="0.5" />
        {art.blush.map(([cx, cy, rx, ry]) => (
          <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} opacity="0.34" />
        ))}
      </g>
      {art.hair.map((shape) => (
        <path key={shape} d={shape} fill={HAIR} />
      ))}
      {art.sweep && (
        <path
          data-rig="sweep"
          d={art.sweep}
          fill={HAIR}
          display={at.display.sweep}
        />
      )}
      {art.hairLight.map((plane) => (
        <path key={plane} d={plane} fill="var(--hero-wife-hair-light)" />
      ))}
      <g data-rig={`features${view}`} transform={t[`features${view}`]}>
        {art.brows.map((brow) => (
          <path key={brow} d={brow} fill={HAIR_DEEP} />
        ))}
        <g data-rig={`eyes${view}`} transform={t[`eyes${view}`]}>
          <g fill="var(--hero-eye)">
            {art.eyes.map(([cx, cy, rx, ry]) => (
              <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />
            ))}
          </g>
          <g stroke={HAIR_DEEP} strokeWidth="1.3" strokeLinecap="round">
            {art.lashes.map((lash) => (
              <path key={lash} d={lash} />
            ))}
          </g>
        </g>
        <path
          d={art.nose}
          stroke="var(--hero-wife-nose)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          data-rig={`lipUpper${view}`}
          d={d[`lipUpper${view}`]}
          fill="var(--hero-wife-lip)"
        />
        <path
          data-rig={`lipLower${view}`}
          d={d[`lipLower${view}`]}
          fill="var(--hero-wife-lip-light)"
        />
      </g>
      <circle
        data-rig={`ring${view}`}
        display={view === "Turned" ? at.display.ringTurned : undefined}
        cx={art.ring[0]}
        cy={art.ring[1]}
        r="4.6"
        stroke="var(--hero-wife-gold)"
        strokeWidth="1.7"
      />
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

// Her working arm is in front of the desk, with the cup. Something drawn
// in front of the desk and partly out of the picture makes the browser draw
// the desk and the laptop again on every frame it moves, a pixel's fraction
// out, and their edges crawl. A rectangle that is not seen and reaches as far
// out as she ever does keeps what is drawn here the same size throughout.
const REACH = { x: -200, y: -40, width: 867, height: 371 };

export function WifeArm({ at, mug }: ArmProps) {
  const t = at.transform;
  return (
    <>
      <rect {...REACH} opacity="0" />
      <g data-rig="stage" transform={t.stage}>
        <g data-rig="mug" transform={t.mug} display={at.display.mug}>
          <MugArt {...mug.taken} />
        </g>
        <g data-rig="mugFresh" transform={t.mugFresh}>
          <MugArt design={mug.fresh} state="full" steam={t.steam} />
        </g>
      </g>
      <g data-rig="armRoot" transform={t.armRoot}>
        <WorkingArm at={at} />
      </g>
    </>
  );
}
