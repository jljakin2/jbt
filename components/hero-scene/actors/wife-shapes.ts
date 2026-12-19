import { morph } from "./morph";

// Her head is drawn once, facing us, and is never swapped for another. She
// turns it by what is on it: her features slide across her face and close
// up on its far side, and the hair behind her shows more on the side she
// has turned from. Everything is in head units, about the middle of her
// head. -x is the side her hair is tucked behind her ear, where the hoop
// shows.
//
// Her hair is parted in the middle and lies close to her head, then falls
// past her shoulders in loose waves. Three tones, as Jeff has two: a deep
// one for what hangs behind her, her own brown for what frames her face,
// and a light plane either side of the parting.

type Oval = [cx: number, cy: number, rx: number, ry: number];

export const HEAD = {
  hairBack:
    "M0 -47C-22 -47 -35.5 -34 -35.5 -12C-35.5 2 -40 12 -43 24C-46 36 -41 46 -44 58C-46 68 -42 78 -34 82C-27 85 -21 81 -19 74L19 74C21 81 27 85 34 82C42 78 46 68 44 58C41 46 46 36 43 24C40 12 35.5 2 35.5 -12C35.5 -34 22 -47 0 -47Z",
  face: "M-25 -8C-25 -29 -15 -40 0 -40C15 -40 25 -29 25 -8C25 6 22 17 15.5 26C10 33 5 37.5 0 37.5C-5 37.5 -10 33 -15.5 26C-22 17 -25 6 -25 -8Z",
  ear: "M-24 -4C-29 -8 -32 -1 -30.5 6C-29.5 11 -26 13 -24 10Z",
  earShade: "M-25.5 -1C-28.5 -2 -29.5 2 -28.8 5.5C-28 8 -26.5 8.5 -25.5 7Z",
  /** What frames her face: over her brow to each side, and down in front. */
  hair: [
    "M0 -47C-22 -47 -35.5 -34 -35.5 -12C-35.5 -8 -34.5 -4 -33 -1L-28.5 -3C-28 -8 -27 -12 -25 -15C-20 -24 -10 -29.5 0 -31Z",
    "M-28 10C-35 17 -40.5 26 -41.5 36C-42.5 46 -38.5 52 -40.5 62C-41.5 70 -38 78 -31 80C-27 74 -29.5 66 -27.5 58C-25.5 48 -30 42 -29 32C-28.5 24 -26.5 18 -24.5 13Z",
    "M-0.8 -47C22 -47 35.5 -34 35.5 -12C35.5 0 40 12 42 24C44 36 40 46 42 58C43 68 40 78 32 80C28 74 30.5 66 28.5 58C26.5 48 31 42 30 32C29 22 26 14 25.5 4C25.3 -3 26.5 -9 25 -15C20 -24 10 -29.5 -0.8 -31Z",
  ],
  /** Light planes: either side of her parting, and down one wave. */
  hairLight: [
    "M-3 -43.5C-15 -42.5 -26.5 -35.5 -31 -22C-24 -30.5 -14 -36 -3 -37.5Z",
    "M3 -43.5C15 -42.5 26.5 -35.5 31 -22C24 -30.5 14 -36 3 -37.5Z",
    "M35 8C38.5 18 40 28 38.5 38C37 28 35 18 33 9Z",
  ],
  brows: [
    "M-20.5 -9C-17 -13.2 -11 -13.8 -6.5 -11.4L-6.8 -9.2C-11.5 -11 -16.5 -10.8 -20.5 -9Z",
    "M20.5 -9C17 -13.2 11 -13.8 6.5 -11.4L6.8 -9.2C11.5 -11 16.5 -10.8 20.5 -9Z",
  ],
  eyes: [
    [-12, -1, 3.1, 3.2],
    [12, -1, 3.1, 3.2],
  ] as Oval[],
  /** An upper-lid line over each eye, flicked at its outer corner. */
  lashes: [
    "M-8.6 -2.4C-10 -5 -14 -5.2 -15.6 -3L-17 -4.1",
    "M8.6 -2.4C10 -5 14 -5.2 15.6 -3L17 -4.1",
  ],
  nose: "M-2.2 12.5C-1 14.2 1.4 14.2 2.6 12.5",
  blush: [
    [-15.5, 12.5, 5.5, 3.2],
    [15.5, 12.5, 5.5, 3.2],
  ] as Oval[],
  /** Middle of her lips, and how far they run to each side. */
  lip: [0, 21.5, 8, 8] as [cx: number, y: number, left: number, right: number],
  ring: [-29, 15.5],
} as const;

/** Collarbones, square on only, in the torso's own units. */
export const COLLAR = [
  "M-13 3.2C-9.5 5.6 -6 6.4 -3 6.8",
  "M13 3.2C9.5 5.6 6 6.4 3 6.8",
];

const n = (v: number) => Math.round(v * 100) / 100;

// Closed lips with a shape: a bowed upper lip and a fuller lower one. Their
// corners sit a little above the line between them, so at rest she looks
// content; a smile lifts and widens them, and the line stays closed.
export function lips(smile: number) {
  const [cx, y, left, right] = HEAD.lip;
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
