import { PAINTED, STAGE } from "../geometry";
import styles from "./backdrop.module.css";
import { WALL } from "./wall";

const ID = "hero-room";

/** The uprights of the built-in shelves, and the boards between them. */
const UPRIGHTS = [4, 83, 162, 241, 316];
const BOARDS = [58, 108, 158, 208, 258];
const UNIT = { left: 4, right: 321, top: 6, thick: 5 };
/** How far short of the frame the desk stops at either end. */
const DESK_INSET = 2;

/**
 * Every book, as [x, top, width, height, colour, lean in degrees]. One that
 * leans turns about its bottom right corner, onto its neighbours. They were
 * laid out once and are kept as laid; only what shows past Jeff is here.
 */
const BOOKS: [number, number, number, number, number, number?][] = [
  [17, 20, 5, 38, 6],
  [22.6, 33, 7, 25, 1],
  [30.2, 23, 6, 35, 4],
  [36.8, 22, 7, 36, 5],
  [44.4, 27, 6, 31, 0],
  [51, 20, 6, 38, 2],
  [9, 75, 6, 33, 2],
  [15.6, 67, 7, 41, 6],
  [23.2, 79, 7, 29, 5],
  [35.8, 78, 7, 30, 0, -14],
  [47.8, 82, 7, 26, 3],
  [55.4, 84, 7, 24, 5],
  [63, 82, 8, 26, 2],
  [71.6, 69, 6, 39, 4],
  [11, 117, 5, 41, 6],
  [16.6, 123, 9, 35, 3],
  [26.2, 120, 5, 38, 0],
  [31.8, 128, 6, 30, 1],
  [38.4, 120, 7, 38, 3],
  [49, 123, 6, 35, 2],
  [9, 180, 8, 28, 2],
  [17.6, 167, 7, 41, 0],
  [25.2, 174, 7, 34, 3],
  [32.8, 182, 6, 26, 6],
  [39.4, 175, 6, 33, 3],
  [9, 224, 10, 34, 3],
  [19.6, 225, 7, 33, 4],
  [27.2, 230, 9, 28, 0],
  [36.8, 217, 9, 41, 2],
  [46.4, 224, 10, 34, 1],
  [62, 224, 7, 34, 5, -17],
  [74, 225, 5, 33, 2],
  [90, 34, 6, 24, 3],
  [96.6, 24, 7, 34, 6],
  [104.2, 20, 7, 38, 2],
  [111.8, 23, 8, 35, 3],
  [123.4, 29, 8, 29, 6],
  [115, 73, 7, 35, 6],
  [122.6, 75, 10, 33, 5],
  [133.2, 71, 6, 37, 1],
  [142.8, 67, 7, 41, 6],
  [150.4, 84, 7, 24, 1],
  [88, 119, 5, 39, 1],
  [93.6, 133, 6, 25, 2],
  [100.2, 124, 6, 34, 1],
  [88, 183, 8, 25, 4],
  [96.6, 181, 7, 27, 2],
  [104.2, 175, 8, 33, 3],
  [112.8, 171, 6, 37, 4],
  [119.4, 170, 8, 38, 1],
  [128, 172, 6, 36, 5],
  [134.6, 173, 6, 35, 6],
  [141.2, 172, 5, 36, 0],
  [90, 219, 7, 39, 2],
  [97.6, 222, 10, 36, 4],
  [108.2, 226, 6, 32, 6],
  [114.8, 219, 7, 39, 2],
  [122.4, 219, 6, 39, 0],
  [167, 17, 10, 41, 4],
  [177.6, 27, 7, 31, 3],
  [185.2, 25, 7, 33, 4],
  [192.8, 18, 10, 40, 6],
  [167, 68, 7, 40, 0],
  [174.6, 73, 10, 35, 3],
  [185.2, 83, 6, 25, 0],
  [191.8, 67, 7, 41, 4],
  [169, 121, 9, 37, 4],
  [178.6, 122, 10, 36, 3],
  [194.2, 129, 8, 29, 2, -14],
  [284, 25, 9, 33, 5],
  [293.6, 25, 10, 33, 1],
  [307.2, 17, 8, 41, 2],
  [286, 84, 6, 24, 2],
  [291, 153, 15, 5, 1],
  [292, 146, 19, 7, 2],
];
const BOOK_COLORS = ["a", "b", "c", "d", "e", "f", "g"].map(
  (name) => `var(--hero-room-book-${name})`,
);

/** How much of the wall there is, from its edge to the inside of its blend. */
const BLEND = Array.from({ length: 9 }, (_, i) => {
  const at = i / 8;
  return [at, at * at * (3 - 2 * at)] as const;
});
const PAINT = { stopColor: "var(--hero-room-wall)" };
const EDGE = { right: WALL.x + WALL.width, bottom: STAGE.deskTop };
/**
 * Its four corners: the middle each is round about, how far from there the
 * wall is all there, and the piece of the wall the corner fills. A bottom
 * one is as round as brings the wall's edge down onto the desk at its end,
 * so there is no wall beside the desk to stop along its top.
 */
const BLEND_CORNERS = [
  { full: WALL.corner.top, top: true, left: true },
  { full: WALL.corner.top, top: true, left: false },
  { full: WALL.blendCorner, top: false, left: true },
  { full: WALL.blendCorner, top: false, left: false },
].map(({ full, top, left }, index) => {
  const r = full + WALL.blend;
  const cx = left ? WALL.x + r : EDGE.right - r;
  const cy = top
    ? WALL.y + r
    : EDGE.bottom - Math.sqrt(r ** 2 - (r - PAINTED - DESK_INSET) ** 2);
  return {
    id: `${ID}-wall-corner-${index}`,
    r,
    cx,
    cy,
    x: left ? WALL.x : cx,
    y: top ? WALL.y : cy,
    width: r,
    height: top ? r : EDGE.bottom - cy,
  };
});

// The wall, in pieces that meet edge to edge: its middle, a strip along
// the top and one across the sides, and the four corners.
function Wall() {
  const [topLeft, topRight, bottomLeft, bottomRight] = BLEND_CORNERS;
  return (
    <g data-part="wall" shapeRendering="crispEdges">
      <linearGradient
        id={`${ID}-wall-across`}
        gradientUnits="userSpaceOnUse"
        x1={WALL.x}
        x2={EDGE.right}
      >
        {BLEND.map(([at, opacity]) => (
          <stop
            key={at}
            offset={(at * WALL.blend) / WALL.width}
            style={PAINT}
            stopOpacity={opacity}
          />
        ))}
        {[...BLEND].reverse().map(([at, opacity]) => (
          <stop
            key={-at}
            offset={1 - (at * WALL.blend) / WALL.width}
            style={PAINT}
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>
      <linearGradient
        id={`${ID}-wall-down`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={WALL.y}
        y2={WALL.y + WALL.blend}
      >
        {BLEND.map(([at, opacity]) => (
          <stop key={at} offset={at} style={PAINT} stopOpacity={opacity} />
        ))}
      </linearGradient>
      {BLEND_CORNERS.map(({ id, cx, cy, r }) => (
        <radialGradient
          key={id}
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={cx}
          cy={cy}
          r={r}
        >
          {[...BLEND].reverse().map(([at, opacity]) => (
            <stop
              key={at}
              offset={1 - (at * WALL.blend) / r}
              style={PAINT}
              stopOpacity={opacity}
            />
          ))}
        </radialGradient>
      ))}
      <rect
        x={topLeft.cx}
        y={WALL.y}
        width={topRight.cx - topLeft.cx}
        height={topLeft.cy - WALL.y}
        fill={`url(#${ID}-wall-down)`}
      />
      <rect
        x={WALL.x}
        y={topLeft.cy}
        width={WALL.width}
        height={bottomLeft.cy - topLeft.cy}
        fill={`url(#${ID}-wall-across)`}
      />
      <rect
        x={bottomLeft.cx}
        y={bottomLeft.cy}
        width={bottomRight.cx - bottomLeft.cx}
        height={EDGE.bottom - bottomLeft.cy}
        fill="var(--hero-room-wall)"
      />
      {BLEND_CORNERS.map(({ id, x, y, width, height }) => (
        <rect
          key={id}
          x={x}
          y={y}
          width={width}
          height={height}
          fill={`url(#${id})`}
        />
      ))}
    </g>
  );
}

// The room Jeff works in: the far wall of it, behind everyone. The wall runs
// past the frame and comes in out of the page from its edges. On it are
// his built-in shelves, the window, and his guitar on its stand under the
// window. Nothing moves.
export function Backdrop() {
  return (
    <g data-layer="room" className={styles.room}>
      <defs>
        <linearGradient id={`${ID}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.skyTop} />
          <stop offset="1" className={styles.skyLow} />
        </linearGradient>
        <clipPath id={`${ID}-glass`}>
          <rect x="342" y="38" width="84" height="98" />
        </clipPath>
      </defs>

      <Wall />

      <g data-part="shelves">
        <rect
          x={UNIT.left}
          y={UNIT.top}
          width={UNIT.right - UNIT.left}
          height={STAGE.deskTop - UNIT.top}
          fill="var(--hero-room-recess)"
        />
        {BOOKS.map(([x, y, width, height, color, lean]) => (
          <rect
            key={`${x} ${y}`}
            x={x}
            y={y}
            width={width}
            height={height}
            rx="1"
            fill={BOOK_COLORS[color]}
            transform={
              lean ? `rotate(${lean} ${x + width} ${y + height})` : undefined
            }
          />
        ))}

        <g data-part="fern">
          <path
            d="M70 46C70 46 64 34 72 24C72 24 79 36 70 46Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M69 47C69 47 58 42 57 31C57 31 69 35 69 47Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M71 47C71 47 82 43 84 33C84 33 72 35 71 47Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M70 46C70 46 74 36 72 24C72 24 79 36 70 46Z"
            fill="var(--hero-room-leaf-shade)"
            opacity="0.5"
          />
          <path
            d="M62 46H79L77.5 56.5C77.4 57.4 76.6 58 75.7 58H65.3C64.4 58 63.6 57.4 63.5 56.5Z"
            fill="var(--hero-room-pot)"
          />
        </g>
        <g data-part="globe">
          <path
            d="M146 49V55M139 58H153L151 54H141Z"
            stroke="var(--hero-room-wood)"
            strokeWidth="2"
            fill="var(--hero-room-wood)"
          />
          <circle cx="146" cy="38" r="11" fill="var(--hero-room-book-a)" />
          <path
            d="M139 33C142 30 146 31 147 34C148 37 144 38 143 41C142 43 139 42 138 39C137 37 137 35 139 33ZM150 37C152 36 155 38 155 41C154 44 151 46 149 44C148 42 148 38 150 37Z"
            fill="var(--hero-room-leaf)"
          />
        </g>
        {/* Its stems hang over the front of the board below it. */}
        <g data-part="ivy">
          <path
            d="M93 97H110L108.6 106.6C108.5 107.4 107.8 108 107 108H96C95.2 108 94.5 107.4 94.4 106.6Z"
            fill="var(--hero-room-pot)"
          />
          <path
            d="M96 98C92 100 90 106 91 113C91.5 118 89 121 90 126M107 98C111 101 112 108 111 114C110.5 118 112 120 111.5 123M101 97C101 92 99 88 100 84"
            stroke="var(--hero-room-leaf-shade)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <g fill="var(--hero-room-leaf)">
            <ellipse cx="101" cy="90" rx="6" ry="8" />
            <ellipse
              cx="94"
              cy="94"
              rx="5"
              ry="6"
              transform="rotate(-30 94 94)"
            />
            <ellipse
              cx="108"
              cy="93"
              rx="5"
              ry="6.5"
              transform="rotate(28 108 93)"
            />
            <ellipse
              cx="90"
              cy="108"
              rx="3.6"
              ry="4.6"
              transform="rotate(-18 90 108)"
            />
            <ellipse
              cx="92"
              cy="118"
              rx="3.4"
              ry="4.4"
              transform="rotate(20 92 118)"
            />
            <ellipse cx="89" cy="127" rx="3.2" ry="4.2" />
            <ellipse
              cx="112"
              cy="109"
              rx="3.6"
              ry="4.6"
              transform="rotate(16 112 109)"
            />
            <ellipse
              cx="110"
              cy="119"
              rx="3.4"
              ry="4.4"
              transform="rotate(-20 110 119)"
            />
          </g>
        </g>
        <g data-part="photo">
          <rect
            x="58"
            y="130"
            width="23"
            height="28"
            rx="2"
            fill="var(--hero-room-wood)"
          />
          <rect
            x="61"
            y="133"
            width="17"
            height="22"
            fill="var(--hero-room-trim)"
          />
          <circle cx="73.5" cy="139" r="2.6" fill="var(--hero-room-sun)" />
          <path
            d="M62 152L67.5 142L71 147L73 144.5L77 152Z"
            fill="var(--hero-room-book-a)"
          />
        </g>
        {/* His old 35mm camera: a black body under a silver top plate, with
            the rewind knob at one end and the wind-on lever at the other. */}
        <g data-part="camera" transform="translate(115 158)">
          <path
            d="M3 -24.5H9V-21H3ZM24 -24H30.5V-21H24ZM12 -21L13.5 -25.5H20.5L22 -21Z"
            fill="var(--hero-room-camera-top)"
          />
          <rect
            y="-17"
            width="34"
            height="17"
            rx="2"
            fill="var(--hero-room-camera)"
          />
          <path
            d="M2 -22H32Q34 -22 34 -20V-15.5H0V-20Q0 -22 2 -22Z"
            fill="var(--hero-room-camera-top)"
          />
          <rect
            x="25.5"
            y="-20"
            width="5"
            height="2.8"
            rx="0.6"
            fill="var(--hero-room-camera)"
          />
          <circle
            cx="17"
            cy="-8.5"
            r="7.6"
            fill="var(--hero-room-camera-top)"
          />
          <circle cx="17" cy="-8.5" r="5.6" fill="var(--hero-room-camera)" />
          <circle
            cx="17"
            cy="-8.5"
            r="3.4"
            fill="var(--hero-room-camera-glass)"
          />
          <circle
            cx="15.6"
            cy="-9.9"
            r="1.1"
            fill="var(--hero-room-camera-top)"
          />
        </g>
        {/* The little Mars rover he and his son built: six bottle-top
            wheels, a flat deck with a solar panel, and a camera on a mast. */}
        <g data-part="rover" transform="translate(46 208) scale(1.15)">
          <g fill="var(--hero-room-rover-far)">
            <circle cx="7.5" cy="-5.5" r="3.6" />
            <circle cx="18.5" cy="-5.5" r="3.6" />
            <circle cx="29" cy="-5.5" r="3.6" />
          </g>
          <path
            d="M10 -11.5L4.5 -4M10 -11.5L15.5 -4M22 -11.5L26.5 -4M24.5 -15V-24.5L26.5 -26M6 -15V-19.5"
            stroke="var(--hero-room-stand)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g fill="var(--hero-room-rover-wheel)">
            <circle cx="4.5" cy="-4" r="4" />
            <circle cx="15.5" cy="-4" r="4" />
            <circle cx="26.5" cy="-4" r="4" />
          </g>
          <g fill="var(--hero-room-camera-top)">
            <circle cx="4.5" cy="-4" r="1.3" />
            <circle cx="15.5" cy="-4" r="1.3" />
            <circle cx="26.5" cy="-4" r="1.3" />
          </g>
          <rect
            x="2"
            y="-15"
            width="27"
            height="5.5"
            rx="1.5"
            fill="var(--hero-room-rover)"
          />
          <rect
            x="8.5"
            y="-17"
            width="13"
            height="2.4"
            rx="0.6"
            fill="var(--hero-room-book-g)"
            transform="rotate(-3 15 -16)"
          />
          <rect
            x="22"
            y="-31"
            width="9"
            height="6"
            rx="1.5"
            fill="var(--hero-room-camera-top)"
            transform="rotate(8 26.5 -28)"
          />
          <circle
            cx="28.4"
            cy="-27.6"
            r="1.5"
            fill="var(--hero-room-rover-wheel)"
          />
          <circle cx="6" cy="-21" r="2.6" fill="var(--hero-room-camera-top)" />
        </g>
        <g data-part="cactus">
          <rect
            x="302"
            y="84"
            width="7"
            height="15"
            rx="3.5"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M302 93H299.5C298.4 93 297.5 92.1 297.5 91V88.5M309 91H311.5C312.6 91 313.5 90.1 313.5 89V86.5"
            stroke="var(--hero-room-leaf)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M297 98H314L312.8 106.6C312.7 107.4 312 108 311.2 108H299.8C299 108 298.3 107.4 298.2 106.6Z"
            fill="var(--hero-room-pot)"
          />
        </g>

        {/* The cupboards under the shelves, a door to each bay. */}
        <rect
          x={UNIT.left}
          y="262"
          width={UNIT.right - UNIT.left}
          height={STAGE.deskTop - 262}
          fill="var(--hero-room-trim)"
        />
        {UPRIGHTS.slice(0, -1).map((x) => (
          <rect
            key={x}
            x={x + 10}
            y="268"
            width="64"
            height="30"
            rx="2"
            stroke="var(--hero-room-shade)"
            strokeWidth="1.5"
          />
        ))}
        {BOARDS.map((y) => (
          <g key={y}>
            <rect
              x={UNIT.left}
              y={y}
              width={UNIT.right - UNIT.left}
              height="4"
              fill="var(--hero-room-trim)"
            />
            <rect
              x={UNIT.left}
              y={y + 4}
              width={UNIT.right - UNIT.left}
              height="2"
              fill="var(--hero-room-shade)"
              opacity="0.6"
            />
          </g>
        ))}
        {UPRIGHTS.map((x) => (
          <rect
            key={x}
            x={x}
            y={UNIT.top}
            width={UNIT.thick}
            height={STAGE.deskTop - UNIT.top}
            fill="var(--hero-room-trim)"
          />
        ))}
        <rect
          x={UNIT.left - 3}
          y={UNIT.top - 3}
          width={UNIT.right - UNIT.left + 6}
          height="9"
          rx="2"
          fill="var(--hero-room-trim)"
        />
      </g>

      <g data-part="window" transform="translate(6 0)">
        {/* The shadow the casing and the sill throw on the wall, then the
            reveal the sash sits back in. */}
        <path
          d="M332.2 28.2H438.2V147.2H332.2ZM325.2 147.2H445.2V154.2H325.2Z"
          fill="var(--hero-room-shade)"
          opacity="0.7"
        />
        <rect
          x="340"
          y="36"
          width="88"
          height="102"
          fill="var(--hero-room-shade)"
        />
        <rect x="342" y="38" width="84" height="98" fill={`url(#${ID}-sky)`} />
        <g clipPath={`url(#${ID}-glass)`}>
          <circle cx="364" cy="61" r="9" fill="var(--hero-room-sun)" />
          <g fill="var(--hero-room-star)">
            <circle cx="399" cy="52" r="1.3" />
            <circle cx="415" cy="70" r="1" />
            <circle cx="404" cy="80" r="1.2" />
            <circle cx="353" cy="98" r="1" />
          </g>
          <path
            d="M342 121C355 108 373 106 388 116C401 108 416 108 426 117V136H342Z"
            fill="var(--hero-room-hill-far)"
          />
          <path
            d="M342 129C358 120 376 122 391 129C404 123 417 123 426 127V136H342Z"
            fill="var(--hero-room-hill)"
          />
        </g>
        {/* The sash: a frame closed all the way round, and its two bars. */}
        <path
          d="M342 38H426V136H342ZM346.5 42.5V84.5H381.5V42.5ZM386.5 42.5V84.5H421.5V42.5ZM346.5 89.5V131.5H381.5V89.5ZM386.5 89.5V131.5H421.5V89.5Z"
          fillRule="evenodd"
          fill="var(--hero-room-trim)"
        />
        {/* The casing, the same width on every side: a head across the top
            with the two sides butted up under it, down to the sill. */}
        <path
          d="M331 27H437V146H331ZM341 37V137H427V37Z"
          fillRule="evenodd"
          fill="var(--hero-room-trim)"
        />
        <path
          d="M331 37H341M427 37H437"
          stroke="var(--hero-room-shade)"
          strokeWidth="0.8"
        />
        {/* A cap over the head, and the sill standing proud of its apron. */}
        <rect
          x="327"
          y="22"
          width="114"
          height="6"
          rx="2"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="331"
          y="28"
          width="106"
          height="1.6"
          fill="var(--hero-room-shade)"
          opacity="0.7"
        />
        <path
          d="M331 153H437V161Q437 163 435 163H333Q331 163 331 161Z"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="324"
          y="145"
          width="120"
          height="8"
          rx="2.5"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="331"
          y="153"
          width="106"
          height="1.6"
          fill="var(--hero-room-shade)"
          opacity="0.7"
        />
      </g>

      {/* His guitar on a floor stand under the window: a dreadnought at the
          size of the room, in a real one's proportions. It is drawn about
          the foot of its body, which is down behind the desk with the
          stand's legs, so only the yoke that holds its neck shows. */}
      <g data-part="guitar" transform="translate(434 305) scale(0.9)">
        <path
          d="M-7.5 -103V-99Q-7.5 -96.5 -5 -96.5H5Q7.5 -96.5 7.5 -99V-103"
          stroke="var(--hero-room-stand)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M0 0C13 0 24.2 -6 24.2 -18C24.2 -27 17 -31 16 -38C15.2 -43.5 17.8 -46 17.8 -51.5C17.8 -58.5 11 -62 0 -62C-11 -62 -17.8 -58.5 -17.8 -51.5C-17.8 -46 -15.2 -43.5 -16 -38C-17 -31 -24.2 -27 -24.2 -18C-24.2 -6 -13 0 0 0Z"
          fill="var(--hero-room-guitar)"
          stroke="var(--hero-room-guitar-edge)"
          strokeWidth="1.4"
        />
        <path
          d="M1 -50C9 -50.5 14.2 -45 13.8 -38C13.5 -33 9.5 -31 6 -33C3 -34.8 1.5 -37 0 -39Z"
          fill="var(--hero-room-guitar-neck)"
        />
        <circle
          cx="0"
          cy="-42.5"
          r="7.6"
          fill="var(--hero-room-guitar)"
          stroke="var(--hero-room-guitar-edge)"
          strokeWidth="1.2"
        />
        <circle cx="0" cy="-42.5" r="5.8" fill="var(--hero-room-guitar-hole)" />
        <rect
          x="-9.5"
          y="-28.5"
          width="19"
          height="3.8"
          rx="1.2"
          fill="var(--hero-room-guitar-neck)"
        />
        {/* The fretboard from the soundhole up to the nut, then the head. */}
        <path
          d="M-3.5 -48.5H3.5L2.7 -105.7L4.6 -109L5 -125.5Q5 -127.5 3 -127.5H-3Q-5 -127.5 -5 -125.5L-4.6 -109L-2.7 -105.7Z"
          fill="var(--hero-room-guitar-neck)"
        />
        <path
          d="M-2.8 -101.3H2.8M-2.9 -93.2H2.9M-3 -86H3M-3.1 -79.5H3.1M-3.1 -73.8H3.1M-3.2 -66.4H3.2M-3.3 -60.1H3.3M-3.4 -54.6H3.4"
          stroke="var(--hero-room-guitar-fret)"
          strokeWidth="0.7"
        />
        <path
          d="M-3 -105.7H3M-4 -27H4"
          stroke="var(--hero-room-guitar-fret)"
          strokeWidth="1.4"
        />
        <path
          d="M-1.9 -27L-1.5 -121M0 -27V-121M1.9 -27L1.5 -121"
          stroke="var(--hero-room-guitar-fret)"
          strokeWidth="0.4"
        />
        <g fill="var(--hero-room-stand)">
          <circle cx="-6.6" cy="-112" r="1.6" />
          <circle cx="-6.8" cy="-117.5" r="1.6" />
          <circle cx="-7" cy="-123" r="1.6" />
          <circle cx="6.6" cy="-112" r="1.6" />
          <circle cx="6.8" cy="-117.5" r="1.6" />
          <circle cx="7" cy="-123" r="1.6" />
        </g>
      </g>
    </g>
  );
}
