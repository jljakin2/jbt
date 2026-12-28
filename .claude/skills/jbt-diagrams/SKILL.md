---
name: jbt-diagrams
description: Draw a diagram or chart for a jeffbuildstech.com post in the site's own animated style. Use when the owner asks for a diagram, chart, graph, figure or animation for a post, or for one to share on social media. Also when he is planning, writing or editing a post and has not mentioned a picture: remind him this exists and name the point worth drawing.
argument-hint: "[what the picture should explain]"
---

# Diagrams for jeffbuildstech.com

Every diagram happens on Jeff's desk: a plain wall, the desk along the foot
of it, and the idea drawn plainly between them. Someone who has seen two of
them should know the third is his with the name covered up.

The ones in `components/diagrams/` are the standard. Look at them on
`/diagrams` before drawing a new one.

**No characters and no speech bubbles, in any diagram.** No people, faces or
mascots, and nothing that stands in for Jeff or his family. What a person does
is a step in the diagram like any other. Just the diagram: the style is the
watermark.

## What each thing means

These meanings never change. That is what makes it a style and not a theme.
Most diagrams need only sheets, shelves, lines and labels. Add one of his
things when it does a job in the picture, never to decorate.

| Thing | Means |
| --- | --- |
| The desk | The ground. Stacks and things stand on it. The site's name is on its front. |
| Blue | The one thing to look at. |
| The rover he built with his son | Whatever moves: a request, a file, attention. Nothing else drives. |
| His camera | Proof: photos, screenshots, records. It flashes when it takes one. |
| The blog's typewriter | Writing. |
| A mug | Waiting, or time off. |
| Hatched blue | Where two things meet, as in the logo. |
| A sheet of paper | A step, a place or a kind of thing. |
| A shelf | Ground higher up. Two levels means two owners or two stages. |
| Books | Things you can count. One book is one of them. |

These come from the rest of his life. They are in `things.tsx`, and each plays
as `p` goes from 0 to 1. The `toolbox` diagram shows them all moving.

| Thing | Means | From |
| --- | --- | --- |
| Tape measure | How much. Its blade is a bar on a chart. | Woodworking |
| Spirit level | A trade-off, or two things in balance. | Woodworking |
| Saw | Cutting scope. | Woodworking |
| Clamp | Joining things, and holding them there. | Woodworking |
| House frame | Work done in stages, in an order that matters. | Building houses |
| Pour-over | A filter: a lot goes in, little gets through. | Coffee |
| Aperture | Focus, or how much is let in. | His photography business |
| Guitar | A signal over time, and how it fades. | Music |
| Putt | A target. `reach` under 1 stops short. | Golf |
| Ball and cones | Getting past one thing after another. | Coaching soccer |
| Boomerang | Feedback: it goes out and comes back. | Woodworking |
| Japanese maple | Slow growth. | Gardening |

Pick by what the idea does, not by which is fun. One of these in a picture is
usually enough, at the size the idea deserves: a tape measure can run the
whole width as the chart itself.

Need something new? Take it from his life or the homepage room (lamp, globe,
cactus, armchair, window), never from a stock set. The repository is public:
an object is fine, a name, an address or anything from a journal is not.

## Colour and type

- Ink on paper, and four marker colours at full strength: blue leads, then
  yellow, coral and mint. Coral also means lost, rejected or spent.
- A single series is the three blues, with yellow for the one book or bar
  worth pointing at. The four markers together are only for telling a few
  things apart.
- Never brown, beige, dusty or muted, on anything. He hates those most. What
  matters less is grey, not a duller colour.
- Light is a barely warm white. Dark is close to black, like the site.
- Aspekta for titles and sentences. Geist Mono for names on things, numbers
  and anything typed. A sentence is never mono.
- The title carries the homepage's highlight.

## Before drawing

1. Write the title. It is a sentence that says what the picture proves, with
   one part of it highlighted. "I ask and I merge. Agents do everything in
   between." is a title. "Agent workflow" is a label.
2. If the title already says it all, stop. The post needs a sentence, not a
   picture.
3. Pick the form from the idea, not from a list of chart types. What would
   this look like if it happened on his desk? Counting is a stack of books. A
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
  and dark. Flat fills. Sheets and circles have an ink line, like the logo.
  Objects don't. No gradients, shadows or glow.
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
- Wait But Why: a rough drawing with a point beats a tidy one without.
