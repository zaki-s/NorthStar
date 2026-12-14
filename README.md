# North Star

A seven-chapter scrapbook experience built with Next.js and React. Chapter access and the motion preference are stored in the visitor’s browser. Music starts only when the visitor turns it on.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Set the question and answer in `.env.local`, then open [http://localhost:3000](http://localhost:3000). Run `npm run build` for a production build and `npm start` to serve it.

## Personalize the story

- Edit [app/story.ts](app/story.ts) to replace the sample questions, appreciation notes, archive entries, and letter. Question answer indexes start at zero.
- Add your photos, audio, and videos to [public/media](public/media). Set the archive entries’ `photo`, `audio`, and `video` fields as needed, or set `narration` to add a spoken letter. Give personal photos meaningful alt text.
- To add songs to the cassette player, put the audio files in `public/media` and add entries to `mixtapeTracks` in [app/story.ts](app/story.ts). Each entry needs a `title` and a `src` such as `/media/our-song.mp3`. `artist` is optional. The first track is selected by default. Use Shuffle to play tracks in random order, Loop all to keep the playlist going, or Loop one to repeat the current track.
- The included landscape and archive still lifes are sample artwork. The background music is an original instrumental loop. The sample scrapbook and letter are drafts to review before sharing.
- Edit `teddyNotes` in [app/story.ts](app/story.ts) to change the handwritten messages in the two green notes. The crochet game uses Mint’s [Brown Teddy Bear](https://mint.gg/free-3d-models/brown-teddy-bear), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), with a yarn stitch texture and two folded paper meshes.

## Private access

The only public page is the garden entrance. Set `NORTH_STAR_ENTRY_QUESTION` to the question that appears there and `NORTH_STAR_ACCESS_KEY` to its answer. The question is visible before sign-in, so share a memorable passphrase privately. Answers ignore capitalization and extra whitespace. With the answer unset, the entrance can be previewed and the story stays locked.

A correct answer opens the story in that tab. Switching tabs or windows keeps the open story available. Refreshing the story requires a fresh answer. Chapter progress is saved in the browser. Use an HTTPS Next.js server when sharing. The in-story gateway questions are part of the experience and appear after the private entrance.

<details>
<summary>Postcard artwork prompt (built-in ImageGen)</summary>

Create a single portrait-oriented 4:5 vintage storybook landscape print for a private scrapbook website called North Star. Hand-painted gouache with screen-printed grain on warm uncoated paper, a winding pale peach footpath starting low center and leading through layered olive, moss and deep forest green hills to blue-green mountains, one oversized muted golden sun sinking behind distant hills in an apricot sky, tiny cream and pale yellow wildflowers along the foreground. Quiet and warm, nostalgic 1970s nature field-guide colors, composition with hills layered in an almost paper-cutaway way, organic texture, generous large simple shapes with deeply detailed flowers in the lower corners. Fill the entire canvas edge to edge. This is the artwork inside a separate UI postcard, so use no lettering, border, Polaroid frame, people, tape, stickers, planet, or watermark.

</details>

<details>
<summary>Memory-wall sample photo prompts (built-in ImageGen)</summary>

**Cassette sample**

Create one landscape-oriented 4:3 casual 35mm film photograph for the image area of a scrapbook Polaroid: an unbranded dark brown portable cassette player and a cream cassette on a rumpled moss-green cloth spread on a small honey-brown wooden table, with a short amber beaded bracelet half cropped at the edge. Late-afternoon orange sunlight cuts diagonally, quietly nostalgic warm brown, burnt orange and olive tones, soft real film grain, human imperfect framing, natural dim shadows, candid ordinary home light. Fill the entire canvas. No lettering, labels, logos, text, people, hands, tape, collage, frame, border, or watermark.

**Crochet sample**

Create one landscape-oriented 4:3 casual 35mm film photograph for the image area of a scrapbook Polaroid: close-up of a small hand-crocheted burnt-orange square and a wooden crochet hook left beside a milky mug on a well-worn dark walnut windowsill. Soft amber late afternoon light makes a bright patch on the timber and a few out-of-focus green leaves just outside; composition feels like a hurried, affectionate photo of an ordinary quiet day, slightly uneven framing, deep espresso and orange tones, authentic fine film grain, no studio styling. Fill the entire canvas. No lettering, labels, logos, text, people, hands, tape, collage, frame, border, or watermark.

</details>

<details>
<summary>Clipboard artwork prompt (built-in ImageGen)</summary>

Create a realistic isolated photograph cutout of one EMPTY well-used small vintage clipboard for a private handmade scrapbook website. Straight down overhead flat lay, perfectly upright rectangular portrait orientation about 3:4, board fills canvas with a small transparent margin. Warm medium brown hardboard with tiny scrapes, slightly softened rounded corners, dusty texture and faint wood fibers; a single realistic tarnished brushed brass spring clip at top center, about one third the width, shuts flat against board. Soft natural window light from upper left. Entire object fully visible edge to edge, including corners. Actual transparent background with clean alpha. No paper, objects, hands, scenery, camera perspective angle, branding, lettering, watermark or graphic illustration.

</details>
