---
name: jbt-diagrams
description: Draw a diagram or chart for a jeffbuildstech.com post in the site's own animated style. Use when the owner asks for a diagram, chart, graph, figure or animation for a post, or for one to share on social media.
argument-hint: "[what the picture should explain]"
---

# Diagrams for jeffbuildstech.com

Every diagram happens in the room on the homepage. A warm wall, the desk
along the foot of it, and things from the room acting out the idea. Someone
who has seen two of them should know the third is Jeff's with the name
covered up.

The four in `components/diagrams/` are the standard. Look at them on
`/diagrams` before drawing a new one.

## What each thing means

These meanings never change. That is what makes it a style and not a theme.

| Thing | Means | From |
| --- | --- | --- |
| The desk | The ground. Bars, stacks and people stand on it. The site's name is on its front. | Homepage |
| Blue | The one thing to look at. | His highlight colour |
| The rover | Whatever moves: a request, a file, attention. Nothing else drives. | Bookcase |
| Hatched blue | Where two things meet. | The logo |
| A sheet of paper | A step, a place or a thing. | |
| A shelf | Ground higher up. Two levels means two owners or two stages. | Bookcase |
| Books | Things you can count. One book is one of them. | Bookcase |
| Jeff | Jeff. Only when he does something in the picture. | Homepage |
| Rust | What was lost, rejected or spent. | Book spines |

Need something new? Take it from the room first: mug, lamp, camera, globe,
plant, window, chair. The kids and the dinosaur are for a post about them.

## Before drawing

1. Write the title. It is a sentence that says what the picture proves, with
   one part of it highlighted. "I ask and I merge. Agents do everything in
   between." is a title. "Agent workflow" is a label.
2. If the title already says it all, stop. The post needs a sentence, not a
   picture.
3. Pick the form from the idea, not from a list of chart types. What would
   this look like if it happened on a desk? Counting is a stack of books. A
   handoff is a drive along a shelf. An overlap is the logo.
4. Real numbers only, with a comment in the file on where they came from. If
   the data doesn't exist yet, say so and don't draw it.
5. Take words from the post or the owner's notes. Say which ones you wrote.

## Drawing

- One file for each diagram: a `Scene`, a function that draws the moment `t`.
  No state, no effects, no randomness, so any frame can be exported.
- Add it to `catalog.ts` (its name in the editor) and `registry.ts` (title,
  highlight, alt text, loop, still, heights).
- Draw it twice from the same code. `tall` is a phone, 340 across. Wide is 620.
  Rearrange for the phone; never shrink. Text is 13 or larger in both.
- Build from `kit.tsx`. Something used in two diagrams belongs there.
- Colours are the `--d-*` variables in `diagrams.module.css`, set for light
  and dark. Flat fills. No outlines round things, gradients, shadows or glow.
- Seven things or fewer. Take out anything the picture still works without.

## Moving

- Motion explains: it shows order, cause or amount. If the still frame says
  as much, let the diagram stay still.
- The still moment is the whole message. It is what shows with motion off, in
  print, before the page is ready and as a shared image. Choose it first.
- One thing moves at a time, and the eye follows it. Use `during`, `along`
  and the curves in `motion.ts`.
- Loops run 9 to 17 seconds, and rest on the finished picture for two.
- Empty places stay visible before they are filled, so nothing jumps.

## Checking

Look at the pictures, not just the code:

- Six moments of the loop, the still one among them, in light and dark, at
  1000 and 390 wide.
- Nothing overlaps, no text is cut off, blue is on one idea.
- Cover the desk. Is it still clearly from this site?
- `npm run lint`, `npm run lint:ui` and `npx tsc --noEmit`.

## Using one

- In a post: add the Diagram block in the editor and pick it by name. It
  appears there once the change is live.
- To share: `npm run dev`, then `npm run diagrams:export <id>`. It saves a PNG
  and an MP4, light and dark, in `diagrams-export/`. `WIDTH=390` gives the
  phone drawing, which suits a phone feed. Send the owner the files.

## Where the style comes from

Taken from what the best blogs do, in December 2026:

- Lenny's Newsletter: one world (the campfire), and a kit that makes the next
  picture quick. The structure carries the idea, as a clipboard does for a
  list of jobs. Address in the corner of every image.
- The Economist: the same small mark in the same place on every chart.
- samwho.dev, ngrok, ciechanow.ski: one colour for one idea, all through a
  picture, and the reader controls the motion.
- Josh Comeau: things with character. A weight on a spring has a face.
- Wait But Why: a rough drawing with a point beats a tidy one without.
