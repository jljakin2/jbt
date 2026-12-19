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
// view to the other as she turns. She is slight: a slender neck, narrow
// shoulders, sides that run almost straight down from under her arms, a
// waist a little in from them, and her hips starting out again just above
// the desk. Her chest sits high, half way between her shoulders and her
// waist. Nothing of her body is wider than her arms hang. She wears a
// fitted short-sleeved top with a scooped neck; its sleeves are drawn on
// her arms.
/** Her collarbones, where the neck of the top shows them. */
export const COLLARBONES = [
  "M-9.5 3.2C-7.5 4.6 -5 5.4 -2.6 5.6",
  "M9.5 3.2C7.5 4.6 5 5.4 2.6 5.6",
];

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
    "M-11 -4C-17 -1 -23 3 -28 9V30H28V9C23 3 17 -1 11 -4Z",
    "M-6.8 -4C-11.6 -1 -16.4 3 -20.4 9V30H24.4V9C20.4 3 15.6 -1 10.8 -4Z",
  ),
  top: morph(
    "M-12 -3C-8 16 8 16 12 -3C19 -1 27 4 32 9C36 12 37.5 16 37 21L26 34C27.5 38 29 42 28.5 47C28 52 25.5 54 25 58C24.5 66 22.5 75 22 84C21.5 94 25 104 29 114C31 124 32 134 33 144V260H-33V144C-32 134 -31 124 -29 114C-25 104 -21.5 94 -22 84C-22.5 75 -24.5 66 -25 58C-25.5 54 -28 52 -28.5 47C-29 42 -27.5 38 -26 34L-37 21C-37.5 16 -36 12 -32 9C-27 4 -19 -1 -12 -3Z",
    "M-7.6 -3C-4.4 16 8.4 16 11.6 -3C17.2 -1 23.6 4 27.6 9C30.8 12 32 16 31.6 21L22.8 34C24 38 25.2 42 24.8 47C24.4 52 22.4 54 22 58C21.6 66 20 75 19.6 84C19.2 94 22 104 25.2 114C26.8 124 27.6 134 28.4 144V260H-24.4V144C-23.6 134 -22.8 124 -21.2 114C-18 104 -15.2 94 -15.6 84C-16 75 -17.6 66 -18 58C-18.4 54 -20.4 52 -20.8 47C-21.2 42 -20 38 -18.8 34L-27.6 21C-28 16 -26.8 12 -23.6 9C-19.6 4 -13.2 -1 -7.6 -3Z",
    { points: 96 },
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
    "M-25 43C-22 53 -11 55 -4 49C-10 52.5 -20 51.5 -25 43Z",
    "M-18 43C-15.6 53 -6.8 55 -1.2 49C-6 52.5 -14 51.5 -18 43Z",
    { points: 32 },
  ),
  bustInner: morph(
    "M25 43C22 53 11 55 4 49C10 52.5 20 51.5 25 43Z",
    "M22 43C19.6 53 10.8 55 5.2 49C10 52.5 18 51.5 22 43Z",
    { points: 32 },
  ),
};
