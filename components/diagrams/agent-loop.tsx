import { Camera, Check, Line, Rover, Sheet, Shelf } from "./kit";
import { along, during, easeOut, mix } from "./motion";
import type { Scene } from "./types";

const SHELF = 172;
const LAYOUT = {
  wide: { sheet: 132, gap: 24, left: 88, lifts: [58, 562], mine: 132, ask: { x: 88, stop: 154 }, merge: { x: 400, stop: 444 }, camera: 490 },
  tall: { sheet: 80, gap: 4, left: 46, lifts: [21, 319], mine: 118, ask: { x: 46, stop: 105 }, merge: { x: 176, stop: 206 }, camera: 247 },
};
const LIFT = 40;
const SHEET_TOP = 18;
const SHEET_HEIGHT = 98;

/** When the rover gets to each stop, and when it leaves. */
const STOPS = {
  ask: { arrives: 0.2, leaves: 1 },
  lift: { arrives: 1.5 },
  shelf: { arrives: 2.2 },
  card: { arrives: 2.9, leaves: 3.8 },
  builder: { arrives: 4.7, leaves: 6.2 },
  evaluator: { arrives: 7.1, leaves: 9 },
  down: { arrives: 9.8 },
  desk: { arrives: 10.8 },
  merge: { arrives: 11.6, leaves: 13.4 },
  home: { arrives: 14.9 },
};
const RESET = 16.2;

export const AgentLoop: Scene = ({ t, tall, height }) => {
  const at = tall ? LAYOUT.tall : LAYOUT.wide;
  const [up, down] = at.lifts;
  const sheetX = (i: number) => at.left + i * (at.sheet + at.gap);
  const middle = (i: number) => sheetX(i) + at.sheet / 2;
  const mineTop = height - 130;

  const rover = along(
    [
      { at: STOPS.ask.leaves, x: at.ask.stop, y: height },
      { at: STOPS.lift.arrives, x: up, y: height },
      { at: STOPS.shelf.arrives, x: up, y: SHELF },
      { at: STOPS.card.arrives, x: middle(0), y: SHELF },
      { at: STOPS.card.leaves, x: middle(0), y: SHELF },
      { at: STOPS.builder.arrives, x: middle(1), y: SHELF },
      { at: STOPS.builder.leaves, x: middle(1), y: SHELF },
      { at: STOPS.evaluator.arrives, x: middle(2), y: SHELF },
      { at: STOPS.evaluator.leaves, x: middle(2), y: SHELF },
      { at: STOPS.down.arrives, x: down, y: SHELF },
      { at: STOPS.desk.arrives, x: down, y: height },
      { at: STOPS.merge.arrives, x: at.merge.stop, y: height },
      { at: STOPS.merge.leaves, x: at.merge.stop, y: height },
      { at: STOPS.home.arrives, x: at.ask.stop, y: height },
    ],
    t,
  );
  const facing = mix(-1, 1, during(t, STOPS.lift.arrives + 0.2, 0.3) - during(t, STOPS.down.arrives + 0.4, 0.3));

  // Each lift goes with the rover, then back for its next trip.
  const upLift = t < STOPS.card.arrives ? along([{ at: STOPS.lift.arrives, x: up, y: height }, { at: STOPS.shelf.arrives, x: up, y: SHELF }], t).y : mix(SHELF, height, during(t, 4, 1.2));
  const downLift = t < 12 ? along([{ at: STOPS.down.arrives, x: down, y: SHELF }, { at: STOPS.desk.arrives, x: down, y: height }], t).y : mix(height, SHELF, during(t, 12, 1.2));

  // The work done at each stop, wiped as the next request comes in.
  const fresh = 1 - during(t, RESET, 0.4);
  const done = (from: number, length = 0.4) => during(t, from, length, easeOut) * fresh;
  const visiting = ({ arrives, leaves }: { arrives: number; leaves: number }) =>
    during(t, arrives - 0.2, 0.2) - during(t, leaves, 0.3);
  // It carries the request from the ask to the merge, and comes back empty.
  const loaded = during(t, 0.6, 0.3) - during(t, 12.5, 0.3);
  const inner = at.sheet - 20;

  return (
    <>
      {/* The rails the lifts run on. */}
      {at.lifts.map((x) => (
        <path key={x} d={`M${x - LIFT / 2 + 2} 10V${height}M${x + LIFT / 2 - 2} 10V${height}`} stroke="var(--d-cord)" strokeWidth={2} strokeLinecap="round" />
      ))}

      <Sheet x={sheetX(0)} y={SHEET_TOP} width={at.sheet} height={SHEET_HEIGHT} title="Card" active={visiting(STOPS.card)}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Check x={10} y={34 + i * 20} p={0} />
            <g opacity={done(STOPS.card.arrives + i * 0.2)}>
              <Line x={29} y={37.5 + i * 20} width={(inner - 19) * [1, 0.75, 0.88][i]} />
            </g>
          </g>
        ))}
      </Sheet>

      <Sheet x={sheetX(1)} y={SHEET_TOP} width={at.sheet} height={SHEET_HEIGHT} title="Builder" active={visiting(STOPS.builder)}>
        <rect x={10} y={34} width={inner} height={52} rx={4} fill="var(--d-screen)" />
        {[[0, 0.5], [0.12, 0.62], [0.12, 0.4], [0, 0.3]].map(([indent, width], i) => (
          <rect
            key={i}
            x={17 + indent * inner}
            y={42 + i * 10}
            width={width * inner * done(STOPS.builder.arrives + i * 0.28, 0.35)}
            height={4}
            rx={2}
            fill={["var(--d-yellow)", "var(--d-mint)", "var(--d-coral)", "var(--d-yellow)"][i]}
          />
        ))}
      </Sheet>

      <Sheet x={sheetX(2)} y={SHEET_TOP} width={at.sheet} height={SHEET_HEIGHT} title="Evaluator" active={visiting(STOPS.evaluator)}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Check x={10} y={34 + i * 20} p={done(STOPS.evaluator.arrives + 0.1 + i * 0.5, 0.35)} />
            <Line x={29} y={37.5 + i * 20} width={(inner - 19) * [1, 0.75, 0.88][i]} />
          </g>
        ))}
      </Sheet>

      <Sheet x={at.ask.x} y={mineTop} width={at.mine} height={76} title="I ask" active={visiting(STOPS.ask)}>
        {[1, 0.75, 0.5].map((width, i) => (
          <Line key={i} x={10} y={35 + i * 12} width={(at.mine - 20) * width * done(i * 0.2)} blue={i === 0} />
        ))}
      </Sheet>

      <Sheet x={at.merge.x} y={mineTop} width={at.mine} height={76} title="I merge" active={visiting(STOPS.merge)}>
        <Check x={at.mine - 22} y={10.5} p={done(12.5)} />
        {/* The same screen photographed at desktop width and on a phone. */}
        {[[10, 58], [76, 20]].map(([x, width], i) => (
          <g key={x}>
            <rect x={x + 0.5} y={31.5} width={width} height={35} rx={3} stroke="var(--d-scribble)" />
            <g opacity={done(STOPS.merge.arrives + i * 0.35)}>
              <rect x={x} y={31} width={width + 1} height={36} rx={3} fill="var(--d-blue)" />
              <rect x={x + 5} y={37} width={width * 0.55} height={4} rx={2} fill="var(--d-paper)" />
              <rect x={x + 5} y={45} width={width - 9} height={16} rx={2} fill="var(--d-paper)" opacity={0.6} />
            </g>
          </g>
        ))}
      </Sheet>

      <Shelf x={at.left - 4} y={SHELF} width={3 * at.sheet + 2 * at.gap + 8} />
      {[[up, upLift], [down, downLift]].map(([x, y]) => (
        <rect key={x} x={x - LIFT / 2} y={y} width={LIFT} height={6} rx={2} fill="var(--d-shelf)" />
      ))}

      <Camera x={at.camera} y={height} flash={during(t, STOPS.merge.arrives, 0.5, easeOut)} />
      <Rover {...rover} facing={facing} loaded={loaded} />
    </>
  );
};
