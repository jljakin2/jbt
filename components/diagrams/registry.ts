import { AgentLoop } from "./agent-loop";
import type { DiagramId } from "./catalog";
import { FourSteps } from "./four-steps";
import { PostsPerYear } from "./posts-per-year";
import { Toolbox } from "./toolbox";
import type { Diagram } from "./types";
import { WorthMyAttention } from "./worth-my-attention";

export const REGISTRY: Record<DiagramId, Diagram> = {
  "four-steps": {
    title: "Most of my notes stay notes. A few become one piece.",
    mark: "A few become one piece.",
    alt: "Four sheets of paper in a row. In Ideas, seven loose notes, some tied together. In Gather, four of them are pulled close. In Arrange, the four are in order. In Write, they are the headline and paragraphs of one finished page.",
    loop: 12,
    still: 9.2,
    heights: { wide: 236, tall: 392 },
    Scene: FourSteps,
  },
  "agent-loop": {
    title: "I ask and I merge. Agents do everything in between.",
    mark: "I ask and I merge.",
    alt: "Two levels. On the lower one, mine, are two sheets: I ask and I merge. On the shelf above, the agents’, are three: Card, Builder and Evaluator. A rover carries my request up to become a card with a checklist, one agent builds it, a separate agent ticks off every line, and it comes back down with photos at desktop and phone width for me to merge.",
    loop: 16.8,
    still: 15.6,
    heights: { wide: 318, tall: 318 },
    Scene: AgentLoop,
  },
  "worth-my-attention": {
    title: "The question isn’t “did it guess my link?” It’s “was it worth my attention?”",
    mark: "“was it worth my attention?”",
    alt: "Two overlapping circles: what Hone showed me, and what was worth my attention. The overlap is what it got right. Attention precision is the overlap against everything shown. Attention cost is what I rejected for each useful one. Memory recall is the overlap against everything worth my attention, including what I had forgotten.",
    loop: 10.2,
    still: 0,
    heights: { wide: 376, tall: 440 },
    Scene: WorthMyAttention,
  },
  "posts-per-year": {
    title: "I wrote 30 posts in 2022, and 7 in the four years since.",
    mark: "7 in the four years since",
    alt: "Stacks of books on a desk, one book for each blog post. 2022 has 30, 2023 has 2, 2024 has 5, and 2025 and 2026 have none.",
    loop: 9,
    still: 8,
    heights: { wide: 300, tall: 300 },
    Scene: PostsPerYear,
  },
  toolbox: {
    title: "Twelve things from my life, and the idea each one draws.",
    mark: "the idea each one draws",
    alt: "Shelves of twelve things, each acting out an idea. A tape measure is how much. A spirit level is a trade-off. A saw is cutting scope. A clamp is holding together. A boomerang is feedback. A pour-over is what gets through. A camera aperture is focus. A guitar is a signal, fading. A putt is on target or not. A ball going over cones is clearing hurdles. A house frame is built in stages. A maple is slow growth.",
    loop: 16,
    still: 14.6,
    heights: { wide: 3 * 162, tall: 6 * 162 },
    Scene: Toolbox,
  },
};
