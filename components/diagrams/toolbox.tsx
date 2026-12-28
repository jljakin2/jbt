import { Label, Shelf } from "./kit";
import { during } from "./motion";
import { Aperture, Boomerang, Clamp, Cones, Guitar, HouseFrame, Level, Maple, PourOver, Putt, Saw, Tape } from "./things";
import type { Scene } from "./types";

const THINGS = [
  { name: "Tape", means: "How much", Thing: Tape },
  { name: "Level", means: "A trade-off", Thing: Level },
  { name: "Saw", means: "Cutting scope", Thing: Saw },
  { name: "Clamp", means: "Holding together", Thing: Clamp },
  { name: "Boomerang", means: "Feedback", Thing: Boomerang },
  { name: "Pour-over", means: "What gets through", Thing: PourOver },
  { name: "Aperture", means: "Focus", Thing: Aperture },
  { name: "Guitar", means: "A signal, fading", Thing: Guitar },
  { name: "Putt", means: "On target, or not", Thing: Putt },
  { name: "Cones", means: "Clearing hurdles", Thing: Cones },
  { name: "House frame", means: "Built in stages", Thing: HouseFrame },
  { name: "Maple", means: "Slow growth", Thing: Maple },
];

const ROW = 162;
/** Where a row's shelf is, from the top of the row. */
const SHELF = 112;
const MARGIN = 18;
/** How long each thing plays, and how long after the one before it starts. */
const PLAY = 2.4;
const STAGGER = 0.95;
/** When it all clears to start again. */
const CLEAR = 15.6;

export const Toolbox: Scene = ({ t, tall, width }) => {
  const columns = tall ? 2 : 4;
  const cell = (width - MARGIN * 2) / columns;
  const shown = during(t, 0, 0.3) - during(t, CLEAR, 0.3);
  return (
    <>
      {Array.from({ length: THINGS.length / columns }, (_, row) => (
        <Shelf key={row} x={MARGIN} y={row * ROW + SHELF} width={width - MARGIN * 2} />
      ))}
      {THINGS.map(({ name, means, Thing }, i) => {
        const x = MARGIN + ((i % columns) + 0.5) * cell;
        const y = Math.floor(i / columns) * ROW + SHELF;
        return (
          <g key={name}>
            <g opacity={shown}>
              <Thing x={x} y={y} p={during(t, 0.4 + i * STAGGER, PLAY, (p) => p)} />
            </g>
            <Label x={x} y={y + 24} anchor="middle" strong mono>{name}</Label>
            <Label x={x} y={y + 41} anchor="middle" soft>{means}</Label>
          </g>
        );
      })}
    </>
  );
};
