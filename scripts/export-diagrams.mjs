// Saves the diagrams as files to share: a PNG of each one's still moment and an
// MP4 of its loop, in light and dark, drawn by the site itself so they match it.
//
//   npm run dev
//   npm run diagrams:export              every diagram
//   npm run diagrams:export agent-loop   just that one
//
// Needs Playwright with Chromium, and ffmpeg. Files go to diagrams-export/, which git ignores.
// SITE sets the address, WIDTH the width in CSS pixels (390 gives the phone drawing).
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";

const { chromium } = createRequire(import.meta.url)("playwright");
const SITE = process.env.SITE ?? "http://localhost:3000";
const WIDTH = Number(process.env.WIDTH ?? 1000);
const OUT = "diagrams-export";
const FPS = 30;
const WORKERS = Math.max(1, Math.min(6, os.cpus().length - 1));

const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

async function open(theme, only) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 1000 }, deviceScaleFactor: 2, colorScheme: theme });
  await page.goto(`${SITE}/diagrams`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // At the size it is drawn, so its edges fall on whole pixels.
  await page.addStyleTag({ content: `[data-diagram]{width:${WIDTH < 640 ? 340 : 620}px;border-radius:0!important} [data-diagram] button,nextjs-portal{visibility:hidden}` });
  // The rest of the page would go on playing, and slow every frame down.
  if (only) await page.addStyleTag({ content: `[data-diagram]:not([data-diagram="${only}"]){display:none}` });
  await page.waitForTimeout(500);
  return page;
}

const seek = (figure, t) =>
  figure.evaluate(
    (el, detail) =>
      new Promise((drawn) => {
        el.dispatchEvent(new CustomEvent("diagram:seek", { detail }));
        requestAnimationFrame(() => requestAnimationFrame(drawn));
      }),
    t,
  );

async function record({ id, loop, still, theme }) {
  const page = await open(theme, id);
  const figure = page.locator(`[data-diagram="${id}"]`);
  const name = `${OUT}/${id}-${theme}`;
  await seek(figure, still);
  await figure.screenshot({ path: `${name}.png` });

  const ffmpeg = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-i", "-", "-vf", "crop=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-movflags", "+faststart", `${name}.mp4`].map(String), { stdio: ["pipe", "inherit", "inherit"] });
  const finished = new Promise((resolve, reject) => ffmpeg.on("error", reject).on("close", (code) => (code ? reject(new Error(`ffmpeg failed on ${name}`)) : resolve())));
  for (let frame = 0; frame < loop * FPS; frame++) {
    await seek(figure, frame / FPS);
    const image = await figure.screenshot({ type: "jpeg", quality: 95 });
    if (!ffmpeg.stdin.write(image)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  ffmpeg.stdin.end();
  await finished;
  await page.close();
  console.log(name);
}

const first = await open("light");
const diagrams = await first.$$eval("[data-diagram]", (els) => els.map(({ dataset }) => ({ id: dataset.diagram, loop: Number(dataset.loop), still: Number(dataset.still) })));
await first.close();

const unknown = only.filter((id) => !diagrams.some((d) => d.id === id));
if (unknown.length) {
  console.error(`No diagram called ${unknown.join(", ")}. There are: ${diagrams.map((d) => d.id).join(", ")}`);
  process.exit(1);
}
const queue = diagrams.filter(({ id }) => !only.length || only.includes(id)).flatMap((d) => ["light", "dark"].map((theme) => ({ ...d, theme })));
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await record(job);
  }),
);
await browser.close();
