// Every diagram on the site, by id. Plain data, so the editor at /studio can
// list them without loading the drawings.
export const DIAGRAMS = [
  { id: "four-steps", name: "Hone: the four steps" },
  { id: "agent-loop", name: "Hone: from request to merge" },
  { id: "worth-my-attention", name: "Hone: the three measures" },
  { id: "posts-per-year", name: "Posts per year" },
  { id: "toolbox", name: "Toolbox: the things a diagram can use" },
] as const;

export type DiagramId = (typeof DIAGRAMS)[number]["id"];
