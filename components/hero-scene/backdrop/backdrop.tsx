import { STAGE } from "../geometry";
import styles from "./backdrop.module.css";

const ID = "hero-room";
/** How far in from each side the wall reaches full strength. */
const SIDE_FADE = 76;
/** The same for the top, where Jeff's hair all but touches the frame. */
const TOP_FADE = 72;
/** A fade that leaves and arrives gently, as [how far along, how shown]. */
const EASE = [
  [0, 0],
  [0.2, 0.1],
  [0.4, 0.35],
  [0.6, 0.65],
  [0.8, 0.9],
  [1, 1],
] as const;
/** The wall ends inside the desk, so no edge of it shows. */
const WALL_BOTTOM = STAGE.deskTop + 6;

// The room Jeff works in: the far wall of it, behind everyone. It has no
// frame of its own. The wall dies away into the page at the sides and the
// top, and the desk covers where it ends. Nothing in it moves.
export function Backdrop() {
  const side = SIDE_FADE / STAGE.width;
  return (
    <g data-layer="room" className={styles.room}>
      <defs>
        <linearGradient id={`${ID}-sides`}>
          {EASE.map(([at, shown]) => (
            <stop
              key={at}
              offset={at * side}
              className={styles.shown}
              stopOpacity={shown}
            />
          ))}
          {EASE.map(([at, shown]) => (
            <stop
              key={at}
              offset={1 - (1 - at) * side}
              className={styles.shown}
              stopOpacity={1 - shown}
            />
          ))}
        </linearGradient>
        <linearGradient id={`${ID}-top`} x1="0" y1="0" x2="0" y2="1">
          {EASE.map(([at, shown]) => (
            <stop
              key={at}
              offset={(at * TOP_FADE) / WALL_BOTTOM}
              className={styles.shown}
              stopOpacity={shown}
            />
          ))}
        </linearGradient>
        <mask
          id={`${ID}-sides-mask`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={STAGE.width}
          height={WALL_BOTTOM}
        >
          <rect
            width={STAGE.width}
            height={WALL_BOTTOM}
            fill={`url(#${ID}-sides)`}
          />
        </mask>
        <mask
          id={`${ID}-top-mask`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={STAGE.width}
          height={WALL_BOTTOM}
        >
          <rect
            width={STAGE.width}
            height={WALL_BOTTOM}
            fill={`url(#${ID}-top)`}
          />
        </mask>
        <radialGradient
          id={`${ID}-glow`}
          gradientUnits="userSpaceOnUse"
          cx="243"
          cy="150"
          r="200"
          gradientTransform="translate(0 30) scale(1 0.8)"
        >
          <stop offset="0" className={styles.glowCore} />
          <stop offset="1" className={styles.glowEdge} />
        </radialGradient>
        <linearGradient id={`${ID}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.skyTop} />
          <stop offset="1" className={styles.skyLow} />
        </linearGradient>
        <clipPath id={`${ID}-glass`}>
          <rect x="338" y="36" width="92" height="102" rx="2" />
        </clipPath>
      </defs>

      <g mask={`url(#${ID}-sides-mask)`}>
        <g mask={`url(#${ID}-top-mask)`}>
          <rect
            width={STAGE.width}
            height={WALL_BOTTOM}
            fill="var(--hero-room-wall)"
          />
          <rect
            width={STAGE.width}
            height={WALL_BOTTOM}
            fill={`url(#${ID}-glow)`}
          />
        </g>
      </g>

      <g data-part="window" mask={`url(#${ID}-sides-mask)`}>
        <rect
          x="332"
          y="30"
          width="104"
          height="114"
          rx="4"
          fill="var(--hero-room-trim)"
        />
        <g clipPath={`url(#${ID}-glass)`}>
          <rect
            x="338"
            y="36"
            width="92"
            height="102"
            fill={`url(#${ID}-sky)`}
          />
          <circle cx="361" cy="60" r="9" fill="var(--hero-room-sun)" />
          <g fill="var(--hero-room-star)">
            <circle cx="399" cy="50" r="1.3" />
            <circle cx="417" cy="68" r="1" />
            <circle cx="405" cy="80" r="1.2" />
            <circle cx="350" cy="96" r="1" />
          </g>
          <path
            d="M338 122C352 108 372 106 388 116C402 108 418 108 430 118V138H338Z"
            fill="var(--hero-room-hill-far)"
          />
          <path
            d="M338 130C356 120 376 122 392 130C406 124 420 124 430 128V138H338Z"
            fill="var(--hero-room-hill)"
          />
        </g>
        <rect
          x="382"
          y="36"
          width="4"
          height="102"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="338"
          y="85"
          width="92"
          height="4"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="326"
          y="144"
          width="116"
          height="7"
          rx="2.5"
          fill="var(--hero-room-trim)"
        />
        <rect
          x="330"
          y="151"
          width="108"
          height="3"
          fill="var(--hero-room-shade)"
        />
      </g>

      <g data-part="picture">
        <rect
          x="78"
          y="34"
          width="54"
          height="44"
          rx="3"
          fill="var(--hero-room-wood)"
        />
        <rect
          x="83"
          y="39"
          width="44"
          height="34"
          fill="var(--hero-room-trim)"
        />
        <circle cx="115" cy="51" r="4.5" fill="var(--hero-room-sun)" />
        <path
          d="M87 69L99 51L107 62L112 56L123 69Z"
          fill="var(--hero-room-book-a)"
        />
      </g>

      <g data-part="shelf">
        <rect
          x="46"
          y="74"
          width="9"
          height="38"
          rx="1.5"
          fill="var(--hero-room-book-c)"
        />
        <rect
          x="56"
          y="80"
          width="8"
          height="32"
          rx="1.5"
          fill="var(--hero-room-book-a)"
        />
        <rect
          x="65"
          y="77"
          width="10"
          height="35"
          rx="1.5"
          fill="var(--hero-room-book-b)"
        />
        <rect
          x="77.5"
          y="81"
          width="8"
          height="32"
          rx="1.5"
          transform="rotate(14 85.5 113)"
          fill="var(--hero-room-book-d)"
        />
        <rect
          x="100"
          y="104"
          width="28"
          height="8"
          rx="1.5"
          fill="var(--hero-room-book-a)"
        />
        <rect
          x="103"
          y="97"
          width="23"
          height="7"
          rx="1.5"
          fill="var(--hero-room-book-b)"
        />
        {/* The green that used to stand on the desk. */}
        <g data-part="shelf-plant">
          <path
            d="M151 97C151 97 145 84 154 74C154 74 161 86 151 97Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M150 98C150 98 137 93 136 80C136 80 150 84 150 98Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M152 98C152 98 165 94 168 82C168 82 153 84 152 98Z"
            fill="var(--hero-room-leaf)"
          />
          <path
            d="M151 97C151 97 155 86 154 74C154 74 161 86 151 97Z"
            fill="var(--hero-room-leaf-shade)"
            opacity="0.5"
          />
          <path
            d="M152 98C152 98 160 90 168 82C168 82 164 95 152 98Z"
            fill="var(--hero-room-leaf-shade)"
            opacity="0.5"
          />
          <path
            d="M141 97H162L160 110C160 111.2 159 112 158 112H145C144 112 143 111.2 143 110Z"
            fill="var(--hero-room-pot)"
          />
        </g>
        <rect
          x="36"
          y="112"
          width="138"
          height="6"
          rx="2"
          fill="var(--hero-room-wood)"
        />
        <rect
          x="40"
          y="118"
          width="130"
          height="3"
          fill="var(--hero-room-shade)"
        />
      </g>
    </g>
  );
}
