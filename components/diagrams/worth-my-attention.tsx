import { circles, Hatch, Label } from "./kit";
import { during } from "./motion";
import type { Scene } from "./types";

const BLUE = "var(--d-blue-wash)";

/** Each measure is the hatched part held against another part of the picture. */
const MEASURES = [
  { name: "Attention precision", asks: ["Was it worth", "showing?"], against: "leftDisc", wash: BLUE },
  { name: "Attention cost", asks: ["How much did I reject", "per useful one?"], against: "leftOnly", wash: "var(--d-coral)" },
  { name: "Memory recall", asks: ["Did it surface what", "I’d forgotten?"], against: "rightDisc", wash: BLUE },
] as const;

const EVERY = 3;
const FADE = 0.45;

export const WorthMyAttention: Scene = ({ t, tall, width, id }) => {
  const r = tall ? 76 : 88;
  const big = circles(width / 2, r + 44, r);
  const cy = r + 44;
  const focus = MEASURES.map((_, i) => during(t, 0.8 + i * EVERY, FADE) - during(t, 0.8 + (i + 1) * EVERY - FADE, FADE));

  return (
    <>
      {MEASURES.map(({ name, against, wash }, i) => (
        <path key={name} d={big[against]} fill={wash} opacity={focus[i]} />
      ))}
      <Hatch id={`${id}-hatch`} d={big.lens} gap={11} />
      <path d={big.leftDisc} stroke="var(--d-ink)" strokeWidth={3} />
      <path d={big.rightDisc} stroke="var(--d-ink)" strokeWidth={3} />
      <Label x={big.left - r * 0.3} y={24} anchor="middle" strong>What Hone showed me</Label>
      <Label x={big.right + r * 0.3} y={24} anchor="middle" strong>Worth my attention</Label>
      <Label x={(big.left - r + width / 2 - r * 0.373) / 2} y={cy + 5} anchor="middle" onBlue={focus[1] > 0.5}>Rejected</Label>
      <Label x={(big.right + r + width / 2 + r * 0.373) / 2} y={cy + 5} anchor="middle">Missed</Label>

      {MEASURES.map(({ name, asks, against, wash }, i) => {
        const x = tall ? 24 : 32 + i * 196;
        const y = tall ? 226 + i * 72 : 252;
        const small = circles(26, 17, 14.5);
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            <path d={small[against]} fill={wash} />
            <path d={small.lens} fill="var(--d-blue)" />
            <path d={small.leftDisc} stroke="var(--d-ink)" strokeWidth={1.5} />
            <path d={small.rightDisc} stroke="var(--d-ink)" strokeWidth={1.5} />
            <g transform={tall ? "translate(66 0)" : "translate(2 0)"}>
              <Label x={0} y={tall ? 13 : 54} strong>{name}</Label>
              {tall ? (
                <Label x={0} y={32} soft>{asks.join(" ")}</Label>
              ) : (
                asks.map((line, n) => <Label key={line} x={0} y={73 + n * 18} soft>{line}</Label>)
              )}
              <rect y={tall ? 42 : 100} width={tall ? 226 : 150} height={3} rx={1.5} fill="var(--d-blue)" opacity={focus[i]} />
            </g>
          </g>
        );
      })}
    </>
  );
};
