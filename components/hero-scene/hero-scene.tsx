import { Backdrop } from "./backdrop/backdrop";
import { Director } from "./director";
import { STAGE } from "./geometry";
import { JeffIdle } from "./jeff-idle";
import { DeskMug } from "./mug";
import { Stage } from "./stage";
import styles from "./hero-scene.module.css";

/** The code that comes up from behind the lid as he types. */
const SHAPES = {
  open: "M3 -4.5L-3 0L3 4.5",
  close: "M-3 -4.5L3 0L-3 4.5",
  slash: "M2.5 -5L-2.5 5",
  brace: "M2.5 -5.5C-0.5 -5.5 1 -1 -2.5 0C1 1 -0.5 5.5 2.5 5.5",
  unbrace: "M-2.5 -5.5C0.5 -5.5 -1 -1 2.5 0C-1 1 0.5 5.5 -2.5 5.5",
};
const GLYPHS: {
  shape: keyof typeof SHAPES;
  x: number;
  color: string;
  /** Seconds into its loop that it leaves the lid. */
  at: number;
  slow?: boolean;
}[] = [
  { shape: "open", x: 196, color: "var(--hero-mug)", at: 0 },
  { shape: "slash", x: 298, color: "var(--hero-mug-gold)", at: 0.32 },
  { shape: "close", x: 212, color: "var(--hero-mug)", at: 0.66 },
  { shape: "brace", x: 314, color: "var(--hero-mug-teal)", at: 1 },
  { shape: "unbrace", x: 282, color: "var(--hero-mug-teal)", at: 3.1 },
  { shape: "open", x: 180, color: "var(--hero-mug-gold)", at: 3.45 },
  {
    shape: "slash",
    x: 196,
    color: "var(--hero-mug-teal)",
    at: 1.9,
    slow: true,
  },
  { shape: "close", x: 314, color: "var(--hero-mug)", at: 5, slow: true },
  { shape: "brace", x: 180, color: "var(--hero-mug)", at: 5.4, slow: true },
];

/** Where his left ends and his right begins, for the code either side. */
const MIDDLE = 246;

type HeroSceneProps = {
  className?: string;
  /** Actors behind Jeff: the far side of the room. */
  backstage?: React.ReactNode;
  /** Actors between Jeff and the desk, so the desk and its props cover them. */
  midstage?: React.ReactNode;
  /** Actors in front of everything. */
  downstage?: React.ReactNode;
};

// The hero picture as layers, back to front. Of Jeff's own desk, what moves
// is his head, his eyes, the screen's light on him, the code coming up from
// behind the lid, and the mug.
export default function HeroScene({
  className,
  backstage,
  midstage,
  downstage,
}: HeroSceneProps) {
  return (
    <div className={className}>
      <Stage label="Jeff working on a project on his laptop">
        <Backdrop />

        <g data-layer="ground" style={{ mixBlendMode: "multiply" }}>
          <rect x="22" y="314" width="422" height="7" fill="var(--hero-ink)" />
        </g>

        <g data-layer="backstage">{backstage}</g>

        <g data-layer="jeff">
          <g data-part="torso">
            <path
              d="M221.247 150.885C221.247 150.885 159.395 175.007 144.668 196.552C144.03 197.492 143.446 198.467 142.919 199.473C130.177 223.668 127.758 292.815 127.758 292.815H354.846L343.445 204.321C340.119 190.754 326.77 178.896 314.445 171.471C302.746 164.416 287.203 156.04 271.915 150.885L221.247 150.885Z"
              fill="var(--hero-ink)"
            />
            <path
              d="M132.489 231.435L141.951 202.926L136.887 232.495"
              fill="var(--hero-ink)"
            />
            <path
              d="M351.298 233.619L343.019 202.926L347.163 234.86"
              fill="var(--hero-ink)"
            />
          </g>
          <g className={styles.screen}>
            <ellipse
              className={styles.screenLight}
              cx="246"
              cy="198"
              rx="72"
              ry="46"
              fill="url(#hero-screen-light)"
            />
          </g>
          <g data-part="head" className={styles.head}>
            <g className={styles.headSway}>
              <path
                d="M270.496 121.13L273.236 156.42L246.008 180.453C246.008 180.453 220.295 157.748 220.012 159.835L226.525 114.219L270.496 121.13Z"
                fill="var(--hero-skin)"
              />
              <path
                d="M278.526 105.073C278.526 105.073 285.676 110.629 287.166 93.626C288.657 76.6227 290.759 72.1344 283.175 77.0842C275.59 82.0341 278.526 105.073 278.526 105.073Z"
                fill="var(--hero-skin)"
              />
              <path
                d="M207.636 102.708C207.636 102.708 200.465 108.264 198.973 91.2607C197.48 74.2575 195.418 69.7691 202.98 74.719C210.542 79.6688 207.636 102.708 207.636 102.708Z"
                fill="var(--hero-skin)"
              />
              <g style={{ mixBlendMode: "multiply" }} opacity="0.57">
                <path
                  d="M278.526 105.073C278.526 105.073 285.676 110.629 287.166 93.626C288.657 76.6227 290.759 72.1344 283.175 77.0842C275.59 82.0341 278.526 105.073 278.526 105.073Z"
                  fill="var(--hero-skin-shade)"
                />
              </g>
              <g style={{ mixBlendMode: "multiply" }} opacity="0.57">
                <path
                  d="M207.636 102.708C207.636 102.708 200.465 108.264 198.973 91.2607C197.48 74.2575 195.418 69.7691 202.98 74.719C210.542 79.6688 207.636 102.708 207.636 102.708Z"
                  fill="var(--hero-skin-shade)"
                />
              </g>
              <g style={{ mixBlendMode: "multiply" }} opacity="0.57">
                <path
                  d="M221.195 147.91C221.195 147.91 257.94 162.774 270.871 126.047L223.134 133.732L221.195 147.91Z"
                  fill="var(--hero-skin-shade)"
                />
              </g>
              <path
                d="M206.457 84.6501C206.457 84.6501 198.23 55.1794 202.144 49.0453C206.058 42.9113 207.462 15.8943 237.649 10.8427C267.837 5.79107 273.191 29.5065 273.191 29.5065C273.191 29.5065 284.661 31.7436 285.503 38.1483C286.346 44.553 288.303 79.6436 278.509 81.4477C268.715 83.2519 206.457 84.6501 206.457 84.6501Z"
                fill="var(--hero-hair)"
              />
              <path
                d="M270.871 44.6372C270.871 44.6372 254.57 8.38911 208.185 38.9371C208.185 38.9371 229.367 41.077 233.777 52.6155C238.187 64.154 270.871 44.6372 270.871 44.6372Z"
                fill="var(--hero-hair-light)"
              />
              <path
                d="M248.625 146.122C248.625 146.122 264.754 148.071 275.047 121.873C285.341 95.6759 280.333 74.2071 280.054 70.8681C279.775 67.5291 278.667 55.2561 278.109 53.8664C277.551 52.4766 270.562 36.9278 250.57 43.8313C250.57 43.8313 231.659 41.3948 226.372 42.7845C221.086 44.1743 209.262 62.0153 207.182 83.1321C205.038 104.863 222.491 143.053 238.053 145.319L248.625 146.122Z"
                fill="var(--hero-skin)"
              />
              <path
                opacity="0.18"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M221.32 112.875C221.32 112.875 236.017 93.6798 272.674 108.206C277.321 99.3533 281.515 90.5645 281.515 90.5645C281.126 101.194 278.944 111.679 275.061 121.572C264.685 148.094 248.427 146.121 248.427 146.121L237.769 145.308C225.823 143.563 212.778 120.75 208.185 100.24C208.185 100.24 214.421 105.566 221.32 112.875ZM261.763 111.87C261.775 111.822 261.78 111.797 261.78 111.797H261.826C261.806 111.821 261.785 111.846 261.763 111.87ZM261.763 111.87C258.744 115.168 234.909 114.547 234.828 114.538C236.544 122.97 245.722 122.76 245.722 122.76C258.71 122.925 261.525 112.828 261.763 111.87Z"
                fill="var(--hero-hair-light)"
              />
              <path
                d="M255.495 72.7841C256.734 71.7423 258.259 71.0345 259.905 70.7383C261.543 70.4089 263.234 70.3684 264.888 70.6189C266.532 70.8753 268.113 71.4008 269.557 72.1704C270.271 72.55 270.945 72.9894 271.572 73.4831C272.185 74.0009 272.742 74.5718 273.236 75.188C272.395 75.0516 271.664 74.8044 270.916 74.6169C270.167 74.4294 269.455 74.1992 268.715 74.0628C267.282 73.6707 265.849 73.432 264.435 73.2104C263.006 72.996 261.564 72.8594 260.117 72.8012C258.578 72.7154 257.035 72.7097 255.495 72.7841V72.7841Z"
                fill="var(--hero-hair)"
              />
              <path
                d="M236.571 72.8523C235.032 72.7551 233.489 72.7381 231.948 72.8011C230.502 72.8593 229.06 72.9959 227.631 73.2103C226.216 73.4661 224.783 73.7047 223.35 74.0628C222.611 74.1992 221.917 74.4634 221.15 74.6169C220.383 74.7703 219.671 75.0516 218.83 75.188C219.324 74.5718 219.881 74.0008 220.494 73.4831C221.12 72.9894 221.795 72.5499 222.509 72.1703C223.953 71.4007 225.534 70.8753 227.178 70.6188C228.835 70.3685 230.529 70.409 232.17 70.7382C233.82 71.0558 235.343 71.7874 236.571 72.8523V72.8523Z"
                fill="var(--hero-hair)"
              />
              <g className={styles.screenChin}>
                <ellipse
                  className={styles.screenLight}
                  cx="246"
                  cy="142"
                  rx="23"
                  ry="15"
                  fill="url(#hero-screen-light)"
                />
              </g>
              <g className={styles.eyeScan}>
                <g data-part="eyes" className={styles.eyes}>
                  <circle
                    cx="260.817"
                    cy="81.6932"
                    r="2.95688"
                    fill="var(--hero-eye)"
                  />
                  <circle
                    cx="230.066"
                    cy="81.6932"
                    r="2.95688"
                    fill="var(--hero-eye)"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>

        <g data-layer="midstage">{midstage}</g>

        <g data-layer="desk">
          <rect x="2" y="294" width="462" height="19" fill="var(--hero-desk)" />
          <DeskMug />
        </g>

        {/* His forearms rest in front of the desk's edge and do not move.
            Their skin carries on below the desk line and is cut off there. */}
        <g data-layer="jeff-forearms" clipPath="url(#hero-above-desk)">
          <clipPath id="hero-above-desk">
            <rect width={STAGE.width} height={STAGE.deskTop} />
          </clipPath>
          <path
            d="M324 241.519L351.379 233L356 252.179L326.802 261L324 241.519V241.519Z"
            fill="var(--hero-ink)"
          />
          <path
            d="M351.413 253.785L361.38 302.5H307.536L327.011 262.469L351.413 253.785Z"
            fill="var(--hero-skin)"
          />
          <path
            d="M327.011 262.469L318 265.676L307.536 293.999L311 293.5L330 263.5L327.011 262.469Z"
            fill="var(--hero-skin)"
          />
          <path
            d="M132.33 231L163.231 237.856L169 264L127 251.895L132.33 231V231Z"
            fill="var(--hero-ink)"
          />
          <path
            d="M176.251 302.5H119.93L130.531 252.602L176.251 266.388V302.5Z"
            fill="var(--hero-skin)"
          />
        </g>

        <g data-layer="laptop">
          <radialGradient id="hero-screen-light">
            <stop stopColor="var(--hero-screen)" />
            <stop
              offset="0.55"
              stopColor="var(--hero-screen)"
              stopOpacity="0.4"
            />
            <stop offset="1" stopColor="var(--hero-screen)" stopOpacity="0" />
          </radialGradient>
          {/* Drawn before the lid, so each symbol comes out from behind it. */}
          <g
            className={styles.work}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {GLYPHS.map(({ shape, x, color, at, slow }) => (
              <g
                key={at}
                className={x < MIDDLE ? styles.codeLeft : styles.codeRight}
                transform={`translate(${x} 192) scale(1.5)`}
              >
                <path
                  className={
                    slow ? `${styles.glyph} ${styles.glyphSlow}` : styles.glyph
                  }
                  style={{ animationDelay: `${at}s` }}
                  d={SHAPES[shape]}
                  stroke={color}
                />
              </g>
            ))}
          </g>
          <rect
            x="163.24"
            y="188.732"
            width="163.22"
            height="99.3511"
            rx="12.49"
            fill="var(--hero-laptop)"
          />
          <circle
            cx="246.033"
            cy="240.773"
            r="8.27926"
            fill="var(--hero-pale)"
          />
          <rect
            x="165.606"
            y="283.354"
            width="158.489"
            height="10.6448"
            rx="4.07"
            fill="var(--hero-laptop-base)"
          />
        </g>

        <g data-layer="downstage">{downstage}</g>

        <JeffIdle />
        <Director />
      </Stage>
    </div>
  );
}
