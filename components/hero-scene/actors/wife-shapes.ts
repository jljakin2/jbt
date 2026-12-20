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
// view to the other as she turns. She is slight and stands straight: a
// slender neck, narrow shoulders held back and level, sides that run almost straight down from under her arms, a
// waist a little in from them, and the hem of her top on her hips, with
// her jeans showing under it above the desk. Her chest sits high, half way between her shoulders and her
// waist. Nothing of her body is wider than her arms hang. She wears a
// fitted short-sleeved top with a scooped neck; its sleeves are drawn on
// her arms.
export const SHAPES = {
  throat: morph("M-8.5 -30H8.5L10 0H-10Z", "M-4.8 -30H8.8L10 0H-6Z", {
    points: 24,
  }),
  neckShade: morph(
    "M-8.5 -26H8.5L8.8 -19C4 -15 -4 -15 -8.8 -19Z",
    "M-4.8 -26H8.8L9 -19C5.2 -15 -1.2 -15 -5 -19Z",
    { points: 24 },
  ),
  // Her skin where the neck of the top shows it, then the top out to the
  // point of each shoulder. The top ends in a hem at her hips; her jeans
  // run on well past the desk, and the slot clips them there.
  shoulders: morph(
    "M-11 -4C-17 -1 -23 3 -28 9V30H28V9C23 3 17 -1 11 -4Z",
    "M-6.8 -4C-11.6 -1 -16.4 3 -20.4 9V30H24.4V9C20.4 3 15.6 -1 10.8 -4Z",
  ),
  top: morph(
    "M-12 -3C-8 16 8 16 12 -3C20 -2 28 0.5 33 4C37 6.5 38.5 10.5 38 16L26 30C27.5 33 29 36 28.5 40C28 44 25.5 45.5 25 48.5C24.5 55 22.5 62 22 69C21.8 76 23.5 82 26.5 88C14 91.5 -14 91.5 -26.5 88C-23.5 82 -21.8 76 -22 69C-22.5 62 -24.5 55 -25 48.5C-25.5 45.5 -28 44 -28.5 40C-29 36 -27.5 33 -26 30L-38 16C-38.5 10.5 -37 6.5 -33 4C-28 0.5 -20 -2 -12 -3Z",
    "M-7.6 -3C-4.4 16 8.4 16 11.6 -3C18 -2 24.4 0.5 28.4 4C31.6 6.5 32.8 10.5 32.4 16L22.8 30C24 33 25.2 36 24.8 40C24.4 44 22.4 45.5 22 48.5C21.6 55 20 62 19.6 69C19.4 76 20.8 82 23.2 88C13.2 91.5 -9.2 91.5 -19.2 88C-16.8 82 -15.4 76 -15.6 69C-16 62 -17.6 55 -18 48.5C-18.4 45.5 -20.4 44 -20.8 40C-21.2 36 -20 33 -18.8 30L-28.4 16C-28.8 10.5 -27.6 6.5 -24.4 4C-20.4 0.5 -14 -2 -7.6 -3Z",
    { points: 96 },
  ),
  // Her jeans, from under the hem of her top down past the desk.
  jeans: morph(
    "M-22 72C-21.8 78 -23.5 84 -27 90C-30 98 -32 108 -33 120V260H33V120C32 108 30 98 27 90C23.5 84 21.8 78 22 72Z",
    "M-15.6 72C-15.4 78 -16.8 84 -19.6 90C-22 98 -23.6 108 -24.4 120V260H28.4V120C27.6 108 26 98 23.6 90C20.8 84 19.4 78 19.6 72Z",
    { points: 48 },
  ),
  // The ribbed band that finishes the neck of the top.
  collar: morph(
    "M-12 -3C-8 16 8 16 12 -3L14.6 -2.3C10 19.5 -10 19.5 -14.6 -2.3Z",
    "M-7.6 -3C-4.4 16 8.4 16 11.6 -3L13.7 -2.3C10 19.5 -6 19.5 -9.7 -2.3Z",
    { points: 48 },
  ),
  // A soft line of light under each side of her chest, where the top turns
  // under, half way from her shoulders to her waist.
  bustOuter: morph(
    "M-25 37C-22 46 -11 48 -4 42.5C-10 45.5 -20 44.5 -25 37Z",
    "M-18 37C-15.6 46 -6.8 48 -1.2 42.5C-6 45.5 -14 44.5 -18 37Z",
    { points: 32 },
  ),
  bustInner: morph(
    "M25 37C22 46 11 48 4 42.5C10 45.5 20 44.5 25 37Z",
    "M22 37C19.6 46 10.8 48 5.2 42.5C10 45.5 18 44.5 22 37Z",
    { points: 32 },
  ),
};
