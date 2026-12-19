import { morph } from "./morph";

// Her head is drawn once, facing us, and is never swapped for another. She
// turns it by what is on it: her features slide across her face and close
// up on its far side, and the hair behind her shows more on the side she
// has turned from. Everything is in head units, about the middle of her
// head.
//
// Her face is a long oval with a high forehead. Her hair is straight,
// parted a little off the middle, swept back off her forehead and tucked
// behind both ears, and falls to her shoulders, where it turns in. Three
// tones, as Jeff has two: a deep one for what hangs behind her, her own
// brown for what lies on her head, and a light plane either side of the
// parting.

export const HEAD = {
  hairBack:
    "M0 -47C-21 -47 -33 -35 -33 -13C-33 2 -35.5 16 -36.5 30C-37.5 44 -37 54 -34 62C-31 67 -24 68 -19.5 64L19.5 64C24 68 31 67 34 62C37 54 37.5 44 36.5 30C35.5 16 33 2 33 -13C33 -35 21 -47 0 -47Z",
  face: "M-23.5 -9C-23.5 -30 -14 -41 0 -41C14 -41 23.5 -30 23.5 -9C23.5 5 21.5 15 17 24C12.5 32.5 7 38 0 38C-7 38 -12.5 32.5 -17 24C-21.5 15 -23.5 5 -23.5 -9Z",
  ears: [
    "M-23 -5C-28 -9 -31 -2 -29.5 5C-28.5 10 -25 12 -23 9Z",
    "M23 -5C28 -9 31 -2 29.5 5C28.5 10 25 12 23 9Z",
  ],
  earShades: [
    "M-24.5 -2C-27.5 -3 -28.5 1 -27.8 4.5C-27 7 -25.5 7.5 -24.5 6Z",
    "M24.5 -2C27.5 -3 28.5 1 27.8 4.5C27 7 25.5 7.5 24.5 6Z",
  ],
  /** What lies on her head, from her parting back to behind each ear. */
  hair: [
    "M4 -47C-20 -47.5 -33 -35 -33 -13C-33 -8 -32.5 -3 -31.5 1L-27.5 -5C-26.5 -8 -25 -11.5 -23 -15C-18 -24 -8 -30.5 4 -32.5Z",
    "M3.4 -47C22 -47 33 -35 33 -13C33 -8 32.5 -3 31.5 1L27.5 -5C26.5 -8 25 -11.5 23 -15C19.5 -23 12.5 -29.5 3.4 -32.5Z",
  ],
  /** Light planes: either side of her parting, and down its length. */
  hairLight: [
    "M1 -43.5C-12 -43 -24 -36.5 -29 -23C-22 -31 -11 -36.5 1 -38Z",
    "M7 -43.5C17 -42.5 25.5 -36 29 -24C23.5 -31 16 -36 7 -37.5Z",
    "M-34 14C-35.5 28 -35.5 42 -33.5 54C-32.5 42 -32 28 -31.5 15Z",
  ],
  brows: [
    "M-19 -10.6C-15.5 -13.6 -10 -14 -5.5 -12.2L-5.7 -10.9C-10 -12.4 -15 -12.2 -19 -10.6Z",
    "M19 -10.6C15.5 -13.6 10 -14 5.5 -12.2L5.7 -10.9C10 -12.4 15 -12.2 19 -10.6Z",
  ],
  /** Middle of each eye: its white, and the iris and pupil in it. */
  eyes: [-11.5, 11.5],
  eyeY: -2,
  /** The edge of each upper lid, level from corner to corner. */
  lids: [
    "M-17.3 -2.8C-15.6 -7.4 -7.6 -7.6 -5.7 -2.8",
    "M17.3 -2.8C15.6 -7.4 7.6 -7.6 5.7 -2.8",
  ],
  /** Down one side of her nose, and round under its tip. */
  nose: "M2.6 4C2.9 7.5 3.2 10 3.3 11.8C3.4 13.8 1.8 14.8 0 14.8C-1.8 14.8 -3.1 14.1 -3.3 12.8",
  blush: [-14.5, 14.5],
  /** Middle of her lips, and how far they run to each side. */
  lip: [0, 23, 8.5, 8.5] as [
    cx: number,
    y: number,
    left: number,
    right: number,
  ],
  studs: [-27.5, 27.5],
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
