import { Camera, Check, Label, Laptop, Line, Rover, Sheet, Shelf } from "./kit";
import { along, during, easeOut, mix } from "./motion";
import type { Scene } from "./types";

const SHELF = 172;
const LAYOUT = {
  wide: { sheet: 108, gap: 22, left: 186, lifts: [156, 584], laptop: 72, request: { x: 21, y: 202 }, pull: { x: 392, width: 132, stop: 440 }, camera: 484 },
  tall: { sheet: 80, gap: 4, left: 46, lifts: [21, 319], laptop: 104, request: { x: 53, y: 244 }, pull: { x: 172, width: 118, stop: 204 }, camera: 246 },
};
const LIFT = 40;
const SHEET_TOP = 18;
const SHEET_HEIGHT = 98;

/** When the rover gets to each stop, and when it leaves. */
const STOPS = {
  me: { leaves: 1 },
  shelf: { arrives: 2 },
  card: { arrives: 2.7, leaves: 3.8 },
  builder: { arrives: 4.7, leaves: 6.2 },
  evaluator: { arrives: 7.1, leaves: 9 },
  lift: { arrives: 9.8 },
  desk: { arrives: 10.8 },
  pull: { arrives: 11.6, leaves: 13.1 },
  home: { arrives: 14.3 },
};
const RESET = 16.2;

export const AgentLoop: Scene = ({ t, tall, height }) => {
  const at = tall ? LAYOUT.tall : LAYOUT.wide;
  const [up, down] = at.lifts;
  const sheetX = (i: number) => at.left + i * (at.sheet + at.gap);
  const middle = (i: number) => sheetX(i) + at.sheet / 2;
  const pull = at.pull.stop;
  const pullTop = height - 130;

  const rover = along(
    [
      { at: STOPS.me.leaves, x: up, y: height },
      { at: STOPS.shelf.arrives, x: up, y: SHELF },
      { at: STOPS.card.arrives, x: middle(0), y: SHELF },
      { at: STOPS.card.leaves, x: middle(0), y: SHELF },
      { at: STOPS.builder.arrives, x: middle(1), y: SHELF },
      { at: STOPS.builder.leaves, x: middle(1), y: SHELF },
      { at: STOPS.evaluator.arrives, x: middle(2), y: SHELF },
      { at: STOPS.evaluator.leaves, x: middle(2), y: SHELF },
      { at: STOPS.lift.arrives, x: down, y: SHELF },
      { at: STOPS.desk.arrives, x: down, y: height },
      { at: STOPS.pull.arrives, x: pull, y: height },
      { at: STOPS.pull.leaves, x: pull, y: height },
      { at: STOPS.home.arrives, x: up, y: height },
    ],
    t,
  );
  const facing = mix(1, -1, during(t, STOPS.lift.arrives + 0.4, 0.3) - during(t, RESET, 0.3));

  // Each lift goes with the rover, then back for its next trip.
  const upLift = t < STOPS.card.arrives ? along([{ at: STOPS.me.leaves, x: up, y: height }, { at: STOPS.shelf.arrives, x: up, y: SHELF }], t).y : mix(SHELF, height, during(t, 4, 1.2));
  const downLift = t < 12 ? along([{ at: STOPS.lift.arrives, x: down, y: SHELF }, { at: STOPS.desk.arrives, x: down, y: height }], t).y : mix(height, SHELF, during(t, 12, 1.2));

  // The work done at each stop, wiped as the next request comes in.
  const fresh = 1 - during(t, RESET, 0.4);
  const done = (from: number, length = 0.4) => during(t, from, length, easeOut) * fresh;
  const visiting = ({ arrives, leaves }: { arrives: number; leaves: number }) =>
    during(t, arrives - 0.2, 0.2) - during(t, leaves, 0.3);
  const merged = done(STOPS.home.arrives, 0.3);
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

      <Sheet x={at.pull.x} y={pullTop} width={at.pull.width} height={76} title="Pull request" active={visiting(STOPS.pull)}>
        {/* The same screen photographed at desktop width and on a phone. */}
        {[[10, 58], [76, 20]].map(([x, width], i) => (
          <g key={x}>
            <rect x={x + 0.5} y={31.5} width={width} height={35} rx={3} stroke="var(--d-scribble)" />
            <g opacity={done(STOPS.pull.arrives + i * 0.35)}>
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

      <Laptop x={at.laptop} y={height} />
      <g transform={`translate(${at.request.x} ${at.request.y})`}>
        <path d="M10 0H92A8 8 0 0 1 100 8V22A8 8 0 0 1 92 30H57L51 38L45 30H10A8 8 0 0 1 2 22V8A8 8 0 0 1 10 0Z" fill="var(--d-blue)" />
        <g opacity={1 - merged}>
          <Label x={51} y={20} anchor="middle" strong mono onBlue>Build this</Label>
        </g>
        <g opacity={merged}>
          <Label x={51} y={20} anchor="middle" strong mono onBlue>Merge it</Label>
        </g>
      </g>

      <Camera x={at.camera} y={height} flash={during(t, STOPS.pull.arrives, 0.5, easeOut)} />
      <Rover {...rover} facing={facing} loaded />
    </>
  );
};
