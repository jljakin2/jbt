import { STAGE } from "../geometry";
import { WALL, WALL_BLEND } from "./wall";

type WallFieldProps = {
  /** A name of its own for each place it is drawn. */
  id: string;
  /** What it is drawn in, and what it fades away into. */
  paint: string;
  ground: string;
  /** How far down it goes: the wall to the desk, a mask on past it. */
  bottom: number;
};

const RIGHT = WALL.x + WALL.width;
const FOOT = {
  top: STAGE.deskTop - WALL.foot.up,
  left: WALL.foot.inset + WALL.foot.across,
  right: STAGE.width - WALL.foot.inset - WALL.foot.across,
};
const FADING = [...WALL_BLEND].reverse();

// How much of the wall there is at each place, drawn in `paint` on
// `ground`: all of it in the middle, coming in from the sides and the top,
// and gone at the desk past the desk's ends. The wall is this in its own
// colour on the page's; the mask over the actors is this in white on black.
export function WallField({ id, paint, ground, bottom }: WallFieldProps) {
  const painted = { stopColor: paint };
  const grounded = { stopColor: ground };
  return (
    <g shapeRendering="crispEdges">
      <linearGradient
        id={`${id}-up`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={STAGE.deskTop}
        y2={FOOT.top}
      >
        {WALL_BLEND.map(([at, opacity]) => (
          <stop key={at} offset={at} style={painted} stopOpacity={opacity} />
        ))}
      </linearGradient>
      {[
        { name: "in-left", from: WALL.foot.inset, to: FOOT.left },
        {
          name: "in-right",
          from: STAGE.width - WALL.foot.inset,
          to: FOOT.right,
        },
      ].map(({ name, from, to }) => (
        <linearGradient
          key={name}
          id={`${id}-${name}`}
          gradientUnits="userSpaceOnUse"
          x1={from}
          x2={to}
        >
          {WALL_BLEND.map(([at, opacity]) => (
            <stop key={at} offset={at} style={painted} stopOpacity={opacity} />
          ))}
        </linearGradient>
      ))}
      <linearGradient
        id={`${id}-sides`}
        gradientUnits="userSpaceOnUse"
        x1={WALL.x}
        x2={RIGHT}
      >
        {FADING.map(([at, opacity]) => (
          <stop
            key={`out-${at}`}
            offset={((1 - at) * WALL.blend) / WALL.width}
            style={grounded}
            stopOpacity={opacity}
          />
        ))}
        {WALL_BLEND.map(([at, opacity]) => (
          <stop
            key={`in-${at}`}
            offset={1 - ((1 - at) * WALL.blend) / WALL.width}
            style={grounded}
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>
      <linearGradient
        id={`${id}-top`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={WALL.y}
        y2={WALL.y + WALL.blend}
      >
        {FADING.map(([at, opacity]) => (
          <stop
            key={at}
            offset={1 - at}
            style={grounded}
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>

      <path
        d={`M${WALL.x} ${WALL.y}H${RIGHT}V${FOOT.top}H${FOOT.right}V${bottom}H${FOOT.left}V${FOOT.top}H${WALL.x}Z`}
        fill={paint}
      />
      {/* Beside each end of the desk it comes in from above and from the
          desk's side, one laid over the other. */}
      {[
        { name: "in-left", x: WALL.x, width: FOOT.left - WALL.x },
        { name: "in-right", x: FOOT.right, width: RIGHT - FOOT.right },
      ].map(({ name, x, width }) => (
        <g key={name}>
          <rect
            x={x}
            y={FOOT.top}
            width={width}
            height={bottom - FOOT.top}
            fill={`url(#${id}-up)`}
          />
          <rect
            x={x}
            y={FOOT.top}
            width={width}
            height={bottom - FOOT.top}
            fill={`url(#${id}-${name})`}
          />
        </g>
      ))}
      <rect
        x={WALL.x}
        y={WALL.y}
        width={WALL.width}
        height={bottom - WALL.y}
        fill={`url(#${id}-sides)`}
      />
      <rect
        x={WALL.x}
        y={WALL.y}
        width={WALL.width}
        height={WALL.blend}
        fill={`url(#${id}-top)`}
      />
    </g>
  );
}
