export type SceneProps = {
  /** The moment to draw, in seconds from the start of the loop. */
  t: number;
  /** True for the narrow drawing a phone gets. */
  tall: boolean;
  /** The size of the drawing. Its foot is the top of the desk. */
  width: number;
  height: number;
  /** A prefix for any id the drawing needs. */
  id: string;
};

export type Scene = (props: SceneProps) => React.ReactNode;

export type Diagram = {
  /** What the picture says, as a sentence. */
  title: string;
  /** The words of the title to highlight. */
  mark: string;
  /** What someone who can't see it needs to know. */
  alt: string;
  /** How long one loop is, in seconds. */
  loop: number;
  /** The moment that says it all: what shows with motion off, in print, and in a shared image. */
  still: number;
  /** The height of the wide drawing (620 across) and of the tall one (340 across). */
  heights: { wide: number; tall: number };
  Scene: Scene;
};
