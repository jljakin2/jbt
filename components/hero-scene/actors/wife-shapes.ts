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
   * stroke for each brow, a round dot for each eye and a small closed
   * smile. Nothing has an outline, and there is no nose.
   */
  brows: [
    "M-16.6 -8.4C-14 -11 -9.2 -11.4 -5.4 -9.7C-9 -10.2 -13 -9.7 -16.6 -8.4Z",
    "M16.6 -8.4C14 -11 9.2 -11.4 5.4 -9.7C9 -10.2 13 -9.7 16.6 -8.4Z",
  ],
  /** Middle of each eye, and how big the dot is: Jeff's, for her head. */
  eyes: [-10.5, 10.5],
  eyeY: -1,
  eyeR: 2.2,
  /** Middle of her mouth, and how far it runs to each side. */
  mouth: [0, 19.5, 6] as [cx: number, y: number, half: number],
  studs: [-27.5, 27.5],
} as const;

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
// view to the other as she turns. She is measured against her own
// shoulders, as a figure is: a neck a quarter as wide as they are, a chest
// four fifths as wide, a waist two thirds as wide and as far below them as
// they are across, and hips as wide as they are again, which the desk
// hides. She wears a fitted short-sleeved top with a scooped neck; its
// sleeves are drawn on her arms.
export const SHAPES = {
  throat: morph("M-11 -30H11L13 0H-13Z", "M-6.8 -30H10.8L12.4 0H-8.4Z", {
    points: 24,
  }),
  neckShade: morph(
    "M-11 -24H11L12 -12C4.5 -6 -5.5 -7 -12 -13Z",
    "M-6.8 -24H10.8L11.6 -12C5.6 -6 -2.4 -7 -7.6 -13Z",
    { points: 24 },
  ),
  // Her skin where the neck of the top shows it, then the top out to the
  // point of each shoulder. The top runs on well past the desk; the slot
  // clips it there.
  shoulders: morph(
    "M-14 -4C-24 -1 -34 3 -42 10V32H42V10C34 3 24 -1 14 -4Z",
    "M-9.2 -4C-17.2 -1 -25.2 3 -31.6 10V32H35.6V10C29.2 3 21.2 -1 13.2 -4Z",
  ),
  top: morph(
    "M-15 -3C-10 15 10 15 15 -3C26 -1 38 3 46 9C50 12 51 17 50 23L41 40C43 46 44 52 43 59C42 68 36 80 33 100C32 112 40 128 47 146V260H-47V146C-40 128 -32 112 -33 100C-36 80 -42 68 -43 59C-44 52 -43 46 -41 40L-50 23C-51 17 -50 12 -46 9C-38 3 -26 -1 -15 -3Z",
    "M-10 -3C-6 15 10 15 14 -3C22.8 -1 32.4 3 38.8 9C42 12 42.8 17 42 23L34.8 40C36.4 46 37.2 52 36.4 59C35.6 68 30.8 80 28.4 100C27.6 112 34 128 39.6 146V260H-35.6V146C-30 128 -23.6 112 -24.4 100C-26.8 80 -31.6 68 -32.4 59C-33.2 52 -32.4 46 -30.8 40L-38 23C-38.8 17 -38 12 -34.8 9C-28.4 3 -18.8 -1 -10 -3Z",
    { points: 96 },
  ),
  // A soft line of light under each side of her chest, where the top turns
  // under.
  bustOuter: morph(
    "M-37 57C-33 69 -15 71 -5 63C-14 68 -30 67 -37 57Z",
    "M-27.6 57C-24.4 69 -10 71 -2 63C-9.2 68 -22 67 -27.6 57Z",
    { points: 32 },
  ),
  bustInner: morph(
    "M37 57C33 69 15 71 5 63C14 68 30 67 37 57Z",
    "M31.6 57C28.4 69 14 71 6 63C13.2 68 26 67 31.6 57Z",
    { points: 32 },
  ),
};
