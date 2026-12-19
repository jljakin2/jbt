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
export const SHAPES = {
  // One mass from her crown down her back, behind her shoulders.
  hairMass: morph(
    "M-37 -14C-40 -42 -23 -50 1 -50C26 -50 42 -41 38 -14C38 8 45 30 45 50C45 66 41 78 33 86C20 90 -20 90 -33 86C-41 78 -45 66 -45 50C-45 30 -38 8 -37 -14Z",
    "M-8 -48C-38 -48 -50 -28 -46 -4C-44 12 -50 30 -50 50C-50 66 -46 80 -39 90C-29 96 -14 92 -8 80L8 62L12 20L2 -40Z",
    { points: 96 },
  ),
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
    "M-31 -8C-31 -38 -18 -46 0 -46C18 -46 31 -38 31 -8C31 18 19 40 0 40C-19 40 -31 18 -31 -8Z",
    "M-20 -30C-8 -46 16 -47 25 -36C30 -29 31.5 -19 30.5 -11C30 -7 29 -5 29.5 -2C31 2 34.5 5 34 8.5C33.5 10.5 30.5 11 30 13C29.8 16 30.5 18 30 21C29.5 27 27 33 21 37.5C15 42 5 42 -3 37C-12 31 -20 22 -23 10C-26 -2 -26 -18 -20 -30Z",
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
  // Parted on the tucked side and swept across her forehead, then down
  // the other side of her face.
  fringe: morph(
    "M-32 2C-38 -28 -24 -49 1 -49C26 -49 40 -37 37 -10C36.5 0 36 8 34 14C33 4 31 -8 27 -17C16 -25 0 -33 -14 -38C-22 -34 -30 -16 -32 2Z",
    "M-21 -4C-34 -6 -44 -24 -36 -37C-28 -50 5 -51 19 -45C26 -41 30 -36 29 -29C23 -33 16 -34 10 -31C-2 -28 -10 -20 -15 -10C-17 -6 -18 -4 -21 -4Z",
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
};
