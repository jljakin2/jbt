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
  /**
   * Her face is made of the parts Jeff's and the boys' are: a thin filled
   * stroke for each brow, a round dot for each eye, soft cheeks and a small
   * closed smile. Nothing has an outline, and there is no nose.
   */
  brows: [
    "M-16.6 -8.4C-14 -11 -9.2 -11.4 -5.4 -9.7C-9 -10.2 -13 -9.7 -16.6 -8.4Z",
    "M16.6 -8.4C14 -11 9.2 -11.4 5.4 -9.7C9 -10.2 13 -9.7 16.6 -8.4Z",
  ],
  /** Middle of each eye, and how big the dot is: Jeff's, for her head. */
  eyes: [-10.5, 10.5],
  eyeY: -1,
  eyeR: 2.2,
  blush: [-14, 14],
  /** Middle of her mouth, and how far it runs to each side. */
  mouth: [0, 19.5, 6] as [cx: number, y: number, half: number],
  studs: [-27.5, 27.5],
} as const;

/** Collarbones, square on only, in the torso's own units. */
export const COLLAR = [
  "M-27 5.5C-20 5 -11 6 -3.5 8.5",
  "M27 5.5C20 5 11 6 3.5 8.5",
];

const n = (v: number) => Math.round(v * 100) / 100;

// A closed smile drawn as the boys' is: one soft shape with its corners
// turned up. At rest she looks content; a smile lifts and widens it, and it
// stays closed.
export function mouth(smile: number) {
  const [cx, y, half] = HEAD.mouth;
  const w = half + 1.2 * smile;
  const corner = y - 0.5 - 1.5 * smile;
  const top = y + 1.3;
  const full = y + 3 + 0.7 * smile;
  return `M${n(cx - w)} ${n(corner)}C${n(cx - w * 0.4)} ${n(top)} ${n(cx + w * 0.4)} ${n(top)} ${n(cx + w)} ${n(corner)}C${n(cx + w * 0.75)} ${n(full - 0.6)} ${n(cx + w * 0.4)} ${n(full)} ${n(cx)} ${n(full)}C${n(cx - w * 0.4)} ${n(full)} ${n(cx - w * 0.75)} ${n(full - 0.6)} ${n(cx - w)} ${n(corner)}Z`;
}

// Her neck, shoulders and top are simple enough to be redrawn from the one
// view to the other as she turns. She is slim and in shape: a slender neck,
// shoulders narrower than his, and a fitted top that is full at the chest
// and comes in to her waist just above the desk.
export const SHAPES = {
  throat: morph("M-7.5 -30H7.5L9 0H-9Z", "M-7 -30H7.5L10 0H-8Z", {
    points: 24,
  }),
  neckShade: morph(
    "M-7.5 -24H7.5L8 -12C3 -6 -4 -7 -8 -13Z",
    "M-7 -29H7.5L9.8 -1.5C4 0.5 -2.5 0.5 -8 -1.5Z",
    { points: 24 },
  ),
  // Bare shoulders, then the top with its armholes curving over them. The
  // top runs on well past the desk; the slot clips it there.
  shoulders: morph(
    "M-11 -3C-24 0 -37 4 -43 13C-46 19 -46 32 -43 42L43 42C46 32 46 19 43 13C37 4 24 0 11 -3Z",
    "M-9 -2C-19 0 -29 6 -33 16C-35 24 -34 34 -31 42L27 42C30 34 30 22 26 12C22 4 16 0 10 -2Z",
  ),
  top: morph(
    "M-11 -3C-7 11 7 11 11 -3C17 -2 22 0 26 3C26 15 26.5 28 29.5 37C34 43 37.5 50 37 58C36 72 26 86 23.5 99C22.5 111 28 126 32 142V260H-32V142C-28 126 -22.5 111 -23.5 99C-26 86 -36 72 -37 58C-37.5 50 -34 43 -29.5 37C-26.5 28 -26 15 -26 3C-22 0 -17 -2 -11 -3Z",
    "M-9 -3C-4 10 9 11 12 -2C16 -1 19 1 22 5C23 16 24 28 26.5 37C32 43 38 50 37.5 58C36.5 72 24 86 21.5 99C20.5 111 24 126 27 142V260H-30V142C-27 126 -21.5 111 -22 99C-23 84 -28 62 -27 42C-22 32 -20 18 -20 3C-16 0 -13 -2 -9 -3Z",
    { points: 96 },
  ),
  // A soft line of light under each side of her chest, where the top turns
  // under.
  bustOuter: morph(
    "M-32 56C-29 67 -13 69 -4 61C-12 66 -26 65 -32 56Z",
    "M-17 59C-13 67 1 69 8 62C1 66 -11 65.5 -17 59Z",
    { points: 32 },
  ),
  bustInner: morph(
    "M32 56C29 67 13 69 4 61C12 66 26 65 32 56Z",
    "M12 62C18 68.5 31 68 36.5 57C31 65 20 65.5 12 62Z",
    { points: 32 },
  ),
};
