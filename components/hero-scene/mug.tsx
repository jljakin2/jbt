"use client";

import { MIRROR_X, type Side } from "./geometry";
import styles from "./hero-scene.module.css";
import { useStage } from "./stage";

/** The mug where the illustration first drew it, on the right of the desk. */
export function MugArt({ steam }: { steam?: "rising" | "gone" }) {
  return (
    <>
      <rect
        x="426.994"
        y="296.363"
        width="40.2136"
        height="56.7721"
        rx="9.55"
        transform="rotate(-180 426.994 296.363)"
        fill="var(--hero-mug)"
      />
      <rect
        x="422.263"
        y="251.418"
        width="31.9343"
        height="7.09651"
        rx="3.54825"
        transform="rotate(-180 422.263 251.418)"
        fill="var(--hero-white)"
      />
      <path
        d="M418.963 245.56C420.06 245.333 421.178 245.831 421.798 246.824C422.418 247.816 422.418 249.109 421.798 250.102C421.178 251.094 420.06 251.593 418.963 251.365H393.629C392.531 251.593 391.413 251.094 390.793 250.102C390.174 249.109 390.174 247.816 390.793 246.824C391.413 245.831 392.531 245.333 393.629 245.56H418.963Z"
        fill="var(--hero-coffee)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M374.953 278.331V261.173C374.962 258.403 377.19 256.16 379.94 256.15H385.342C388.094 256.155 390.324 258.401 390.329 261.173V278.331C390.324 281.103 388.094 283.349 385.342 283.354H379.94C377.19 283.344 374.962 281.101 374.953 278.331ZM379.94 260.898C379.792 260.907 379.675 261.026 379.666 261.174V278.332C379.675 278.48 379.792 278.598 379.94 278.607H385.342C385.489 278.598 385.607 278.48 385.615 278.332V261.174C385.607 261.026 385.489 260.907 385.342 260.898H379.94Z"
        fill="var(--hero-mug)"
      />
      {steam && (
        <g
          data-part="steam"
          className={
            steam === "gone"
              ? `${styles.steamSway} ${styles.steamGone}`
              : styles.steamSway
          }
        >
          <path
            className={styles.steamRise}
            opacity="0.74"
            d="M402.293 188.732C402.293 188.732 388.678 199.546 402.293 220.272C402.293 220.272 412.345 228.833 402.293 245.504C402.293 245.504 424.261 233.79 415.445 217.118C406.628 200.447 403.528 213.514 402.293 188.732Z"
            fill="var(--hero-white)"
          />
        </g>
      )}
    </>
  );
}

// The desk has two places for the mug, one each side of the plant in paint
// order, so on the left it stands in front of the leaves. Only the place the
// mug is at draws anything.
export function DeskMug({ at }: { at: Side }) {
  const { mug } = useStage();
  if (mug.side !== at || !mug.onDesk) return null;
  return (
    <g
      data-part="mug"
      transform={
        at === "left" ? `translate(${MIRROR_X} 0) scale(-1 1)` : undefined
      }
    >
      <MugArt steam={mug.steaming ? "rising" : "gone"} />
    </g>
  );
}
