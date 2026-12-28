import { Backdrop } from "./backdrop/backdrop";
import { Director } from "./director";
import { DESK, STAGE } from "./geometry";
import { JeffFace } from "./jeff-face";
import { JeffIdle } from "./jeff-idle";
import { DeskMug } from "./mug";
import { BackstageReach, DownstageReach, Stage } from "./stage";
import styles from "./hero-scene.module.css";

type HeroSceneProps = {
  className?: string;
  /** Actors behind Jeff: the far side of the room. */
  backstage?: React.ReactNode;
  /** Actors between Jeff and the desk, so the desk and its props cover them. */
  midstage?: React.ReactNode;
  /** Actors in front of everything. */
  downstage?: React.ReactNode;
};

/** How much of the desk's top shows above its front edge. */
const DESK_TOP_DEPTH = 7;
const DESK_UNDERLAP = 2;

// The hero picture as layers, back to front. Of Jeff's own desk, what moves
// is his head, his eyes, the screen's light on him, and the mug.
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
        <BackstageReach />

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
              <JeffFace />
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

        <g data-layer="midstage">{midstage}</g>

        <g data-layer="desk">
          {/* A desk the size of a desk, standing inside the room. Its top
              overhangs its front a little at each end and starts two units
              above its edge, under what stands on it. The laptop, his shirt
              and the desk all end on that line, and the browser draws them
              on separate sheets that it sets down up to half a pixel apart:
              without the overlap, whoever passes behind shows between them
              as a hairline. */}
          <rect
            x={DESK.left + 4}
            y={STAGE.deskTop - DESK_UNDERLAP}
            width={DESK.right - DESK.left - 8}
            height={DESK.bottom - STAGE.deskTop + DESK_UNDERLAP}
            rx={3}
            fill="var(--hero-desk-front)"
          />
          <rect
            x={DESK.left}
            y={STAGE.deskTop - DESK_UNDERLAP}
            width={DESK.right - DESK.left}
            height={DESK_TOP_DEPTH + DESK_UNDERLAP}
            rx={3}
            fill="var(--hero-desk)"
          />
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

        <g data-layer="downstage">
          <DownstageReach />
          {downstage}
        </g>

        <JeffIdle />
        <Director />
      </Stage>
    </div>
  );
}
