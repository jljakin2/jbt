import { morph } from "./morph";

// Her head is drawn twice and never redrawn between the two: square on, as
// she is at the desk, and three-quarters on facing +x, as she walks. The rig
// shows one or the other and swaps them at the middle of a turn. Facing -x
// is the three-quarter drawing mirrored. Everything is in head units, about
// the middle of her head. Square on, -x is the side her hair is tucked
// behind her ear, where the hoop shows.
//
// Three tones of hair, as Jeff has two: a deep one for what hangs behind
// her, her own brown for what frames her face, and a light plane on the
// crown.

type Oval = [cx: number, cy: number, rx: number, ry: number];
export type HeadArt = {
  hairBack: string;
  face: string;
  ear: string;
  earShade: string;
  /** What frames her face, as one or two shapes. */
  hair: string[];
  /** Light planes: on her crown, and down the length of it. */
  hairLight: string[];
  /**
   * Facing -x her other side shows, where her hair falls over the ear: this
   * lies over the ear and the hoop there.
   */
  sweep?: string;
  brows: string[];
  eyes: Oval[];
  /** An upper-lid line over each eye, flicked at its outer corner. */
  lashes: string[];
  nose: string;
  blush: Oval[];
  /** Middle of her lips, and how far they run to each side. */
  lip: [cx: number, y: number, left: number, right: number];
  ring: [cx: number, cy: number];
};

export const SQUARE: HeadArt = {
  hairBack:
    "M-36 -12C-39 -34 -26 -47 0 -47C26 -47 40 -34 37 -10C36 6 42 20 44 36C45.5 50 47 62 42 74C39 80 33 83 28 80C24 78 22 76 20 72L-20 72C-23 79 -30 85 -37 82C-44 78 -47 66 -45 54C-43.5 44 -46 34 -44 24C-42.5 12 -35.5 4 -36 -12Z",
  face: "M-27 -8C-27 -30 -16 -41 0 -41C16 -41 27 -30 27 -8C27 6 23.5 18 16 27C10.5 33.5 5 37 0 37C-5 37 -10.5 33.5 -16 27C-23.5 18 -27 6 -27 -8Z",
  ear: "M-26 -4C-31 -8 -34 -1 -32.5 6C-31.5 11 -28 13 -26 10Z",
  earShade: "M-27.5 -1C-30.5 -2 -31.5 2 -30.8 5.5C-30 8 -28.5 8.5 -27.5 7Z",
  hair: [
    "M-9 -46.5C-24 -46 -37 -36 -36.5 -14C-36.5 -8 -35 -3 -33 0L-29.5 -3C-29 -14 -26 -27 -17 -34C-15.5 -35.5 -14 -36.5 -13 -37Z",
    "M-9 -46.5C14 -50 38 -40 38 -12C38 4 43 18 44 34C45 48 44 58 40 66C37 72 33 76 28 77C31 70 33.5 60 32.5 48C31.5 36 27.5 28 26.5 16C26 8 26.5 0 25.5 -8C24.5 -15 22 -19 18 -22C9 -29 -4 -31 -13 -37C-12 -40 -10.5 -43 -9 -46.5Z",
  ],
  hairLight: [
    "M-4 -42.5C14 -44.5 30 -36 33.5 -17C27 -29 13 -35 -6 -37.5Z",
    "M35.5 2C39.5 16 42 30 41.5 46C39 32 36.5 18 33.5 4Z",
  ],
  brows: [
    "M-20.5 -9.4C-17 -13.4 -11.5 -13.8 -7 -11.6L-7.2 -9.8C-11.5 -11.4 -16.5 -11.2 -20.5 -9.4Z",
    "M20.5 -9.4C17 -13.4 11.5 -13.8 7 -11.6L7.2 -9.8C11.5 -11.4 16.5 -11.2 20.5 -9.4Z",
  ],
  eyes: [
    [-12.5, -1, 3, 3],
    [12.5, -1, 3, 3],
  ],
  lashes: [
    "M-9.2 -2.4C-10.6 -4.9 -14.4 -5.1 -16 -3L-17.3 -4",
    "M9.2 -2.4C10.6 -4.9 14.4 -5.1 16 -3L17.3 -4",
  ],
  nose: "M-2.2 12.5C-1 14.2 1.4 14.2 2.6 12.5",
  blush: [
    [-16.5, 12.5, 5.5, 3.2],
    [16.5, 12.5, 5.5, 3.2],
  ],
  lip: [0, 21, 7, 7],
  ring: [-31, 15.5],
};

export const TURNED: HeadArt = {
  hairBack:
    "M-6 -46C-32 -47 -47 -30 -45 -6C-44 10 -50 26 -51 44C-52 58 -51 70 -46 80C-40 86 -30 86 -24 80C-18 70 -13 56 -10 44L-6 20ZM16 12C26 18 30 30 30 46C30 58 27 66 24 70L14 70L10 40Z",
  face: "M-16 -34C-4 -43 14 -43 23 -34C28.5 -28 30.5 -19 30 -11C29.8 -8 28.8 -5.5 29 -3C29.3 2 31.3 7 30.8 11.5C30.3 17 28 23 24.5 28C21.5 32.5 17.5 36 12 36C5 36 -3 32 -9.5 25C-15 19 -19 10 -20 0C-21 -12 -20 -26 -16 -34Z",
  ear: "M-13 -6C-19 -10 -23 -3 -21.5 5C-20.5 10 -17 12.5 -13.5 10Z",
  earShade: "M-14.5 -3C-18 -4.5 -19.5 0 -18.6 4C-18 7 -16 8 -14.6 6.5Z",
  hair: [
    "M29.5 -20C31 -34 22 -47.5 6 -48.5C-22 -51 -45 -38 -45 -10C-45 4 -49 18 -50 34C-51 50 -50 62 -46 72C-43 79 -38 83 -32 82C-35 72 -33 60 -29 48C-25 36 -21 24 -21.5 9C-24.5 4 -25 -3 -22 -8C-18.5 -11.5 -15 -10 -13.5 -6.5L-11 -2C-9.5 -8 -8 -14 -3 -20C3 -27 15 -31 24 -29C26.5 -28 28.5 -24.5 29.5 -20Z",
  ],
  hairLight: [
    "M4 -46C-16 -48 -36 -39 -41 -18C-33 -31 -15 -39 8 -40Z",
    "M-41 6C-44 22 -46 38 -45 54C-42 40 -40 24 -38 8Z",
  ],
  sweep:
    "M-9 -25C-4 -14 -3 0 -5 14C-7 30 -10 46 -20 64C-25 56 -28 44 -28 30C-28 18 -25.5 8 -25 0C-24 -11 -19 -20 -9 -25Z",
  brows: [
    "M3.5 -9C7 -12.8 13 -13 16.8 -10.8L16.6 -8.8C12.5 -10.4 7.5 -10.4 3.5 -9Z",
    "M21.5 -10.8C24 -12.8 27.5 -12.4 29.3 -10.2C27 -11 24 -10.6 21.6 -9Z",
  ],
  eyes: [
    [10, -1, 3, 3],
    [25, -1, 2.3, 3],
  ],
  lashes: [
    "M13.4 -3C11.8 -5.4 8 -5.4 6.6 -3.2L5.2 -4.6",
    "M22.8 -3C23.8 -5 26.4 -5 27.2 -3.2",
  ],
  nose: "M21.5 9C23.5 11.5 23 13.5 20.5 13.8",
  blush: [[8.5, 12.5, 5.5, 3.2]],
  lip: [19, 21, 6.6, 4.2],
  ring: [-18.5, 15],
};

/** Collarbones, square on only, in the torso's own units. */
export const COLLAR = [
  "M-13 3.2C-9.5 5.6 -6 6.4 -3 6.8",
  "M13 3.2C9.5 5.6 6 6.4 3 6.8",
];

const n = (v: number) => Math.round(v * 100) / 100;

// Closed lips with a shape: a bowed upper lip and a fuller lower one. Their
// corners sit a little above the line between them, so at rest she looks
// content; a smile lifts and widens them, and the line stays closed.
export function lips(smile: number, [cx, y, left, right]: HeadArt["lip"]) {
  const corner = y - 0.5 - 2.3 * smile;
  const line = corner + ((y + 0.4 - corner) * 4) / 3;
  const l = cx - left - 1.4 * smile;
  const r = cx + right + 1.4 * smile;
  const full = y + 3.9 + 0.4 * smile;
  const between = `C${n(cx + right * 0.45)} ${n(line)} ${n(cx - left * 0.45)} ${n(line)} ${n(l)} ${n(corner)}`;
  return {
    upper: `M${n(l)} ${n(corner)}C${n(cx - left * 0.55)} ${n(corner - 1.9)} ${n(cx - 1.9)} ${n(y - 2.6)} ${n(cx)} ${n(y - 1.7)}C${n(cx + 1.9)} ${n(y - 2.6)} ${n(cx + right * 0.55)} ${n(corner - 1.9)} ${n(r)} ${n(corner)}${between}Z`,
    lower: `M${n(r)} ${n(corner)}${between}C${n(cx - left * 0.6)} ${n(full)} ${n(cx + right * 0.6)} ${n(full)} ${n(r)} ${n(corner)}Z`,
  };
}

// Her neck, shoulders and top are simple enough to be redrawn from the one
// view to the other as she turns.
export const SHAPES = {
  throat: morph("M-10 -30H10L11.5 0H-11.5Z", "M-9 -30H10L12.5 0H-10.5Z", {
    points: 24,
  }),
  neckShade: morph(
    "M-10 -24H10L10.5 -12C4 -5 -5 -6 -10.5 -13Z",
    "M-9 -29H10L12.3 -1.5C5 0.5 -3 0.5 -10.3 -1.5Z",
    { points: 24 },
  ),
  // Bare shoulders, then the top with its armholes curving over them. The
  // top runs on well past the desk; the slot clips it there.
  shoulders: morph(
    "M-15 -3C-30 0 -45 5 -52 15C-56 22 -56 36 -52 46L52 46C56 36 56 22 52 15C45 5 30 0 15 -3Z",
    "M-12 -2C-24 0 -36 6 -40 17C-42 26 -41 38 -38 46L33 46C37 36 36 22 31 12C26 4 19 0 13 -2Z",
  ),
  top: morph(
    "M-15 -3C-10 13 10 13 15 -3C22 -2 29 0 34 3C34 20 38 34 46 46C49 66 48 90 46 112C45 134 50 152 52 172V260H-52V172C-50 152 -45 134 -46 112C-48 90 -49 66 -46 46C-38 34 -34 20 -34 3C-29 0 -22 -2 -15 -3Z",
    "M-12 -3C-6 11 11 12 15 -2C20 -1 24 1 28 5C30 20 33 34 38 46C42 56 43 66 40 76C37 90 32 100 31 112C30 130 36 150 39 172V260H-42V172C-40 150 -35 132 -36 112C-37 92 -38 70 -37 46C-30 36 -26 22 -26 3C-21 0 -17 -2 -12 -3Z",
    { points: 96 },
  ),
};
