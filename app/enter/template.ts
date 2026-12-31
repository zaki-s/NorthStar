import { answerLimit } from "../access";
import { handoffPetalCount } from "../garden-handoff";

const plants = [
  [1, 69, 59, 540, "flax", 13],
  [2, 58, 80, 420, "daisy", -13],
  [4, 25, 34, 770, "bell", 8],
  [7, 34, 72, 150, "poppy", 8],
  [8, 53, 38, 810, "gold", -8],
  [10, 73, 85, 730, "blush", -8],
  [12, 19, 43, 240, "flax", 10],
  [14, 64, 50, 590, "bell", 10],
  [15, 47, 103, 270, "daisy", 12],
  [18, 25, 70, 440, "gold", -7],
  [20, 37, 33, 740, "daisy", 4],
  [23, 56, 61, 620, "poppy", 9],
  [24, 20, 44, 580, "flax", 7],
  [28, 31, 54, 310, "blush", -13],
  [30, 36, 40, 860, "bell", 7],
  [35, 18, 48, 530, "daisy", 8],
  [38, 25, 29, 740, "flax", -12],
  [41, 9, 25, 560, "blush", 15],
  [45, 11, 30, 880, "gold", -8],
  [49, 18, 31, 760, "bell", 10],
  [54, 14, 36, 770, "blush", 12],
  [58, 20, 28, 540, "flax", -8],
  [63, 23, 52, 420, "gold", -12],
  [66, 30, 36, 680, "bell", 13],
  [71, 34, 57, 540, "daisy", 14],
  [74, 19, 31, 470, "flax", -10],
  [77, 59, 75, 260, "poppy", -9],
  [79, 49, 43, 690, "bell", 9],
  [81, 29, 72, 670, "daisy", 12],
  [84, 43, 40, 830, "flax", 5],
  [87, 75, 97, 550, "gold", 9],
  [90, 58, 51, 680, "bell", 7],
  [92, 42, 118, 250, "blush", -8],
  [95, 23, 33, 710, "daisy", 13],
  [97, 74, 60, 620, "flax", -9],
  [98, 63, 79, 720, "daisy", 11],
  [3, 44, 38, 660, "blush", -7],
  [10, 13, 32, 450, "gold", -14],
  [15, 34, 39, 560, "flax", 8],
  [21, 66, 47, 870, "blush", -10],
  [26, 25, 31, 580, "gold", -13],
  [33, 13, 26, 740, "flax", 12],
  [43, 17, 24, 480, "daisy", 5],
  [53, 7, 27, 690, "gold", -13],
  [62, 11, 30, 760, "blush", 10],
  [68, 25, 37, 440, "flax", -9],
  [75, 46, 54, 800, "blush", 10],
  [82, 17, 31, 650, "bell", -10],
  [89, 32, 47, 530, "daisy", 10],
  [96, 49, 40, 810, "blush", -13],
] as const;

const petalsPerFlower = { daisy: 9, poppy: 5, blush: 6, gold: 7, flax: 5, bell: 4 };

export const wrongAnswerHints = [
  "uhm... your actual full name",
  "..wait hold on who tf are you",
  "...i think you might be tresspassing here human!!",
  "..should i just tell you the answer? nah, i think you should figure it out yourself",
  "i mean, i guess you could try again, but i dont think you'll get it right",
  "you know what, just leave. this is a private place.",
  "cheki, ka wewe si you know who, just fuck off",
];

function bedSegment(x: number, count: number) {
  const width = 100 / count;
  const group = Math.min(count - 1, Math.max(0, Math.floor(x / width)));
  return { group, localX: (x - group * width) * count };
}

function bedPosition(group: number, count: number) {
  return `--bed-x:${group * 100 / count}%;--bed-width:${100 / count}%`;
}

function flowerBed() {
  const stands = Array.from({ length: 7 }, () => "");
  plants.forEach(([x, height, size, delay, kind, lean]) => {
    const count = petalsPerFlower[kind];
    const { group, localX } = bedSegment(x, stands.length);
    const petals = Array.from({ length: count }, (_, index) =>
      `<i class="petal" style="--angle:${index * 360 / count}deg"><span class="petal-face"></span></i>`
    ).join("");

    stands[group] += `<div class="plant plant--${kind}${size >= 72 ? " plant--feature" : ""}${size >= 94 ? " plant--large" : ""}" style="--x:${localX}%;--height:${height}%;--size:${size}px;--delay:${delay}ms;--lean:${lean}deg">
  <span class="stem"></span><span class="leaf leaf--left"></span><span class="leaf leaf--right"></span>
  <span class="bloom">${petals}<i class="pollen"></i></span>
</div>`;
  });
  return stands.map((stand, group) =>
    `<div class="flower-stand" style="${bedPosition(group, stands.length)};--stand-delay:${(group * 4 % stands.length) * 109}ms">${stand}</div>`
  ).join("\n");
}

function grassBed(foreground: boolean) {
  const count = foreground ? 92 : 83;
  const groups = ["", "", ""];
  for (let index = 0; index < count; index++) {
    const height = 30 + (index * (foreground ? 53 : 37)) % (foreground ? 128 : 171);
    const lean = ((index * 29) % 72) - 36;
    const x = ((index + .2) / count) * 100;
    const { group, localX } = bedSegment(x, groups.length);
    const width = 4 + (index * 17) % 13;
    const opacity = .49 + (index * 31) % 43 / 100;
    groups[group] += `<i style="--blade-x:${localX}%;--blade-h:${height}px;--blade-w:${width}px;--blade-lean:${lean}deg;--blade-opacity:${opacity}"></i>`;
  }
  const tufts = groups.map((group, index) =>
    `<div class="grass-tufts" style="${bedPosition(index, groups.length)};--tuft-delay:${(index * 2 % groups.length) * 135 + (foreground ? 145 : 0)}ms">${group}</div>`
  ).join("");
  return `<div class="grass${foreground ? " grass--front" : ""}">${tufts}</div>`;
}

const fronds = [
  [-1, 43, 25], [5, 27, -19], [11, 35, -11], [16, 24, 16], [20, 30, -18],
  [28, 18, 20], [34, 21, -12], [40, 14, 23], [48, 12, 9], [57, 17, -20],
  [65, 19, 14], [71, 24, -21], [77, 31, 9], [83, 23, -19], [89, 37, 15],
  [94, 29, -13], [100, 43, -23],
] as const;

function fernBed() {
  const beds = ["", "", "", ""];
  fronds.forEach(([x, height, lean]) => {
    const { group, localX } = bedSegment(x, beds.length);
    const leaves = Array.from({ length: 7 }, (_, index) =>
      `<i style="--leaf-y:${15 + index * 10}%;--leaf-spread:${1 - index * .09}"></i>`
    ).join("");
    beds[group] += `<div class="fern" style="--fern-x:${localX}%;--fern-h:${height}%;--fern-lean:${lean}deg">${leaves}</div>`;
  });
  return beds.map((bed, group) =>
    `<div class="fern-bed" style="${bedPosition(group, beds.length)};--fern-delay:${(group * 3 % beds.length) * 125}ms">${bed}</div>`
  ).join("");
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

export function entranceFeedback(message: string, retryAfter?: number) {
  return message + (retryAfter
    ? ` Try again in about ${Math.ceil(retryAfter / 60)} minutes.`
    : "");
}

export function entrancePage(message: string, retryAfter?: number, skipIntro = false) {
  const question = "What’s your name?";
  const length = Array.from(question).length;
  const words = question.split(/\s+/);
  const letters = Array.from(words.join("")).length;
  const writingTime = letters * 52 + words.length * 82 + (words.length - 1) * 48;
  const typeSize = Math.min(11, 228 / length);

  return `<!doctype html>
<html lang="en" data-intro="${message || skipIntro ? "no" : "yes"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#2f493b">
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="A little garden with a private door.">
  <title>A private entrance</title>
  <link rel="preload" href="/entrance/caveat-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/entrance/entrance.css">
  <link rel="stylesheet" href="/entrance/garden-handoff.css">
  <script src="/entrance/entrance.js"></script>
</head>
<body>
  <main class="garden-door">
    <div class="garden" aria-hidden="true">${grassBed(false)}${fernBed()}${flowerBed()}${grassBed(true)}</div>
    <div class="seed-stars" aria-hidden="true"><i>✧</i><i>✦</i><i>·</i><i>✧</i><i>·</i></div>
    <div class="garden-wind" aria-hidden="true"></div>
    <button class="petal-pin" type="button" aria-label="Stir the petals" title="Stir the petals" hidden><span aria-hidden="true"></span></button>

    <div class="door-center">
      <section class="arrival" aria-labelledby="arrival-title">
        <h1 id="arrival-title">For you.</h1>
        <button type="button" id="show-question">See what’s inside</button>
      </section>

      <section class="question" aria-labelledby="question-title">
        <h1 id="question-title" tabindex="-1" aria-label="${escapeHtml(question)}" style="--writing-time:${writingTime}ms;--question-size:${typeSize}cqi">
          <span class="question-line" aria-hidden="true"><span class="question-reveal"><span class="question-ink">${escapeHtml(question)}</span></span></span>
        </h1>
        <form method="post" action="/enter">
          <label for="answer">Your answer</label>
          <div class="answer-entry">
            <input type="password" id="answer" name="answer" required maxlength="${answerLimit}"
              autocomplete="current-password" autocapitalize="none" spellcheck="false"${message ? ' aria-describedby="answer-message"' : ""}>
            <button class="answer-reveal" id="answer-reveal" type="button" aria-label="Show password" aria-pressed="false">
              <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12s3.5-6.5 9.8-6.5 9.8 6.5 9.8 6.5-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
              <svg class="eye-closed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 3 18 18M10.6 5.7A10.7 10.7 0 0 1 12 5.5c6.3 0 9.8 6.5 9.8 6.5a16 16 0 0 1-3.1 3.8M6.2 6.3A17.5 17.5 0 0 0 2.2 12S5.7 18.5 12 18.5a10 10 0 0 0 3-.5M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>
            </button>
          </div>
          <p class="password-peek-note" id="password-peek-note" role="status" hidden>You dont trust writing in your name?? fr??</p>
          <p id="answer-message" class="answer-message" role="alert" data-hints="${escapeHtml(JSON.stringify(wrongAnswerHints))}"${message ? "" : " hidden"}>${escapeHtml(entranceFeedback(message, retryAfter))}</p>
          <button type="submit">Open the door</button>
        </form>
      </section>
    </div>
  </main>
  <div class="garden-handoff" aria-hidden="true">
    <div class="handoff-wash"></div>
    <div class="handoff-petals">${Array.from({ length: handoffPetalCount }, (_, index) => `<i style="--petal-index:${index}"></i>`).join("")}</div>
  </div>
</body>
</html>`;
}
