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
// shoulders, as a figure is: a slender neck a fifth as wide as they are,
// ribs that come straight in under her arms to a chest three quarters as
// wide, a waist under three fifths as wide, and hips out again, which the
// desk hides. Nothing of her body is wider than her arms hang. She wears a fitted short-sleeved top with a scooped neck; its
// sleeves are drawn on her arms.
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
  // point of each shoulder. The top runs on well past the desk; the slot
  // clips it there.
  shoulders: morph(
    "M-12 -4C-20 -1 -28 3 -34 9V30H34V9C28 3 20 -1 12 -4Z",
    "M-7.6 -4C-14 -1 -20.4 3 -25.2 9V30H29.2V9C24.4 3 18 -1 11.6 -4Z",
  ),
  top: morph(
    "M-12 -3C-8 14 8 14 12 -3C22 -1 33 4 40 9C44 12 45.5 16 45 21L33 38C34.5 44 36 51 35.5 58C35 68 29 80 26.5 97C26 110 31 126 37 144V260H-37V144C-31 126 -26 110 -26.5 97C-29 80 -35 68 -35.5 58C-36 51 -34.5 44 -33 38L-45 21C-45.5 16 -44 12 -40 9C-33 4 -22 -1 -12 -3Z",
    "M-7.6 -3C-4.4 14 8.4 14 11.6 -3C19.6 -1 28.4 4 34 9C37.2 12 38.4 16 38 21L28.4 38C29.6 44 30.8 51 30.4 58C30 68 25.2 80 23.2 97C22.8 110 26.8 126 31.6 144V260H-27.6V144C-22.8 126 -18.8 110 -19.2 97C-21.2 80 -26 68 -26.4 58C-26.8 51 -25.6 44 -24.4 38L-34 21C-34.4 16 -33.2 12 -30 9C-24.4 4 -15.6 -1 -7.6 -3Z",
    { points: 96 },
  ),
  // A soft line of light under each side of her chest, where the top turns
  // under.
  bustOuter: morph(
    "M-31 56C-28 67 -13 69 -4 62C-12 66 -25 65 -31 56Z",
    "M-22.8 56C-20.4 67 -8.4 69 -1.2 62C-7.6 66 -18 65 -22.8 56Z",
    { points: 32 },
  ),
  bustInner: morph(
    "M31 56C28 67 13 69 4 62C12 66 25 65 31 56Z",
    "M26.8 56C24.4 67 12.4 69 5.2 62C11.6 66 22 65 26.8 56Z",
    { points: 32 },
  ),
};
