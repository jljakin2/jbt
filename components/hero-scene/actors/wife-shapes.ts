import { mirror, morph, redraw } from "./morph";

// Her outlines, each drawn twice: square on, as she is at the desk, and
// three-quarters on facing +x, as she walks. Turning takes each of them from
// the one drawing to the other. Square on she is not the same on both sides
// (her hair is tucked behind the ear at -x), so turning to face -x is its own
// change and not the mirror of turning to face +x.

const EAR = "M-30 -5C-35 -8 -38 0 -36 7C-35 12 -31 14 -29 11Z";
const TURNED_EAR = "M-19 -7C-25 -10 -29 -2 -27 6C-26 11 -22 13 -19 10Z";
const TURNED_BROWS = {
  near: "M0 -10.4C3.5 -13.2 9.5 -13.2 13.5 -10.8C9.5 -11.9 3.5 -11.7 0 -10.4Z",
  far: "M19 -10.9C21.5 -13 25.5 -13 28 -11C25.5 -11.9 21.5 -11.9 19 -10.9Z",
};
// The lock that falls over her far shoulder as she walks hangs behind her
// chest; this much of it shows, under her jaw and past her neck.
const FAR_LOCK =
  "M29 -28C41 -18 35 -4 40 8C45 22 35 31 39 44C42 56 48 62 43 75C39 85 28 87 22 80C18 72 23 60 21 50L19 8Z";
const FAR_LOCK_SHOWING =
  "M31 22C36 22 38 27 39 32C40 37 38 41 39 44L30 46L22 41Z";
const NEAR_LOCK =
  "M-22 2C-33 12 -27 26 -31 39C-35 52 -27 62 -31 74C-32 83 -26 89 -19 86C-13 82 -15 72 -14 62C-12 50 -17 40 -15 28C-14 18 -16 10 -19 6Z";
/** Between the two sides of her hair, behind her neck. */
export const HAIR_BEHIND_NECK = "M-13 40H13L12 74H-12Z";

export const SHAPES = {
  hairMass: morph(
    "M-38 -12C-42 -48 -22 -60 2 -60C29 -60 45 -44 41 -12C42 -2 54 4 54 17C54 28 44 32 46 43C48 54 58 58 55 70C52 82 38 90 27 86C19 84 14 79 12 72L-12 72C-14 79 -19 84 -27 86C-38 90 -52 82 -55 70C-58 58 -48 54 -46 43C-44 32 -54 28 -54 17C-54 4 -39 -2 -38 -12Z",
    "M-24 -58C-48 -54 -55 -26 -47 -3C-43 9 -59 15 -58 31C-57 44 -45 46 -48 59C-51 71 -62 74 -57 86C-52 96 -35 97 -25 90C-16 84 -10 77 -8 68L8 62L12 20L2 -42Z",
    { points: 96 },
  ),
  // Square on it is out of sight behind her neck.
  farLock: morph(HAIR_BEHIND_NECK, FAR_LOCK, { points: 48 }),
  throat: morph("M-13 -30H13L15 0H-15Z", "M-11 -30H13L16 0H-13Z", {
    points: 24,
  }),
  neckShade: morph(
    "M-13 -24H13L14 -8C4 0 -6 -2 -14 -12Z",
    "M-11 -24H13L15 -8C6 0 -4 -2 -12 -12Z",
    { points: 24 },
  ),
  // Bare shoulders, then the top with its armholes curving over them. The
  // top runs on well past the desk; the slot clips it there.
  shoulders: morph(
    "M-18 -2C-36 1 -54 6 -61 17C-65 25 -65 38 -60 46L60 46C65 38 65 25 61 17C54 6 36 1 18 -2Z",
    "M-14 -2C-28 0 -42 6 -46 18C-48 26 -47 38 -43 46L36 46C41 36 40 22 34 12C28 4 20 0 14 -2Z",
  ),
  top: morph(
    "M-17 -3C-10 10 10 10 17 -3C25 -2 32 0 38 3C38 22 43 36 54 46C57 70 58 92 55 112C53 134 60 152 62 172V260H-62V172C-60 152 -53 134 -55 112C-58 92 -57 70 -54 46C-43 36 -38 22 -38 3C-32 0 -25 -2 -17 -3Z",
    "M-13 -3C-6 9 12 10 17 -2C22 -1 27 1 31 5C33 20 37 34 43 46C47 56 48 66 45 76C42 90 36 100 35 112C34 130 40 150 43 172V260H-46V172C-44 150 -38 132 -39 112C-40 92 -42 70 -40 46C-32 36 -28 22 -28 3C-23 0 -18 -2 -13 -3Z",
    { points: 96 },
  ),
  face: morph(
    "M-31 -8C-31 -38 -18 -46 0 -46C18 -46 31 -38 31 -8C31 16 18 43 0 43C-18 43 -31 16 -31 -8Z",
    "M-20 -30C-8 -46 16 -47 25 -36C30 -29 31.5 -19 30.5 -11C30 -7 29 -5 29.5 -2C31 2 34.5 5 34 8.5C33.5 10.5 30.5 11 30 13C29.8 16 30.5 18 30 21C29.5 27 27 34 21 39C15 44 5 44 -3 38C-12 31 -20 22 -23 10C-26 -2 -26 -18 -20 -30Z",
    { points: 96 },
  ),
  // The ear her hair is tucked behind. Turning the other way it goes in
  // behind her cheek, and the ear on her other side comes out from her hair.
  ear: morph(EAR, TURNED_EAR, {
    away: redraw(EAR, (x, y) => [x + 12, y]),
    points: 24,
  }),
  otherEar: morph(mirror(EAR), mirror(EAR), {
    away: mirror(TURNED_EAR),
    points: 24,
  }),
  // One mass swept across the forehead from the tucked side.
  fringe: morph(
    "M-31 0C-37 -32 -22 -56 3 -56C28 -56 42 -40 38 -10C37 -4 35 -3 33 -4C31 -10 28 -14 23 -17C12 -23 -2 -32 -17 -33C-24 -30 -30 -16 -31 0Z",
    "M-21 -4C-36 -6 -50 -30 -38 -48C-26 -62 8 -62 24 -52C34 -45 36 -34 32 -24C26 -30 18 -33 10 -31C-2 -28 -10 -20 -15 -10C-17 -6 -18 -4 -21 -4Z",
    { points: 96 },
  ),
  browLeft: morph(
    "M-20.5 -10.4C-17 -13.2 -11 -13.2 -7.5 -10.6C-11 -11.7 -17 -11.7 -20.5 -10.4Z",
    TURNED_BROWS.near,
    { away: mirror(TURNED_BROWS.far), points: 24 },
  ),
  browRight: morph(
    "M20.5 -10.4C17 -13.2 11 -13.2 7.5 -10.6C11 -11.7 17 -11.7 20.5 -10.4Z",
    TURNED_BROWS.far,
    { away: mirror(TURNED_BROWS.near), points: 24 },
  ),
  // What falls in front of her: a lock over the far shoulder and one inside
  // the near shoulder, clear of the arm.
  lockRight: morph(
    "M30 -10C35 2 29 13 33 24C37 35 29 43 31 53C33 63 28 73 21 81C30 90 48 88 55 72C58 60 48 54 46 43C44 32 54 28 54 17C54 4 42 -2 41 -12C38 -22 32 -18 30 -10Z",
    FAR_LOCK_SHOWING,
    { away: mirror(NEAR_LOCK) },
  ),
  lockLeft: morph(
    "M-31 34C-36 42 -30 50 -33 59C-36 68 -30 76 -24 82C-20 88 -10 84 -12 77C-18 70 -20 62 -18 54C-16 46 -20 40 -20 34Z",
    NEAR_LOCK,
    { away: mirror(FAR_LOCK_SHOWING) },
  ),
};
