# Kulit Kerang Ajaib Simulator

Single-page toy: type or say a question, pull the shell's ring, get a random answer in Indonesian. No build step, no dependencies to install. UI text is Indonesian.

## Run
Double-click `start.bat`, or `python -m http.server 8000 --bind 127.0.0.1`. Opening `index.html` as a file fails: the GLB needs HTTP. three.js 0.180.0 and the Grandstander font come from CDNs, so it needs internet.

## Files
- `raw audio/`, `previews/` and the `.webp` style reference are git-ignored, so they exist only on the owner's computer.
- `README.md`: public overview; its images are in `docs/`.
- `index.html`: page, scene, pulling and speech. Answers are in `ANSWERS`.
- `magic_conch_shell_spongebob_fan_art.glb`: the shell model.
- `bg/back.png`, `bg/mid.png`, `bg/front.png`: parallax layers. `mid` and `front` are transparent. `front` renders above the shell canvas.
- `ui-sfx.js`: title music and sound effects. Clips are in `audio/`, originals in `raw audio/`, edits in `audio/SOURCES.md`.
- `entry.js`: title screen and the bubble wipe into the game (skipped with `prefers-reduced-motion`).
- `gimmicks.js`, `gimmicks.css`: pretend loading on buttons (`conchLoading`) and achievements (`AWARDS`, saved in `localStorage` under `kerang-pencapaian`).
- `tokens.js`: question counter, ritual and joke shop. `voice-input.js`: speech recognition. `bg/current.js`: kelp movement.
- `icons/`: `og-image.jpg` (link preview; its tags in `index.html` hard-code https://puja-kerang-ajaib.vercel.app/), title-screen logo and favicons (favicons are cropped to the shell), made from `raw audio/Logo and Favicon.jpeg`.
- `key-bg.bat`: turns magenta in `bg/mid-raw.png` and `bg/front-raw.png` into transparency, overwriting `mid.png` and `front.png`. Needs ffmpeg.
- `static-assets-upload5387657123043768446.webp`: style reference only, not used by the page.

## Things that break easily
- The GLB is one mesh. `RING_RANGES` in `index.html` hard-codes the triangle index ranges of the ring and cord so the ring can move; the modelled cord is dropped and redrawn as a stretching cylinder. A different or re-exported GLB needs new ranges, plus new `socket`, `ringAxis` and ring origin values. A `console.assert` flags an index-count mismatch.
- Pull states: `idle` -> `drag` (pointer) or `auto` (button/Enter) -> `wind` -> `idle`. A pull shorter than `MIN_PULL` winds back without an answer.
- All layers use `object-fit: cover`, so keep them the same aspect ratio (16:9) or they will not line up.
- Speech is used only when the browser has an Indonesian voice; otherwise the answer is text only. This is deliberate.
- Keep the visible MALZman / CC BY 4.0 credit: the model's licence requires it.
- Keep `prefers-reduced-motion` support and the button/Enter alternative to dragging.

## Status
Checked in headless Chrome at 1440x810 and 390x844: drag, short pull, Enter. Not checked: sound and voice by ear, a real phone. There is no automated test in the repo.

## To do
The current `bg/*.png` are placeholders. Replace them with Gemini images:
1. Attach the `.webp` reference to each prompt below, 16:9, all in one chat so the style matches.
2. Save as the filename in each heading, run `key-bg.bat`, refresh.
3. Check the edges for magenta fringes, that the rocks sit on the horizon, and that the front layer does not cover the input on desktop or phone.

### `bg/back.png`
```
Using the attached image only as a style reference, paint an empty underwater cartoon background, 16:9 landscape. Remove the shell, the hand and all foreground objects. Top 35%: a dark, murky kelp forest, blurry blackish-green silhouettes fading into darkness. Bottom 65%: a flat sandy seabed in muted sage green, lighter toward the bottom, with loose horizontal gouache brush strokes and small scattered red, yellow and teal specks. The horizon is a soft, nearly straight line 35% down from the top. Hand-painted 2D TV cartoon background, visible brush texture. No rocks, no bright plants, no characters, no text, no border.
```

### `bg/mid-raw.png`
```
Same hand-painted cartoon style as the attached image, 16:9 landscape. Paint only a row of 7 separate clumps of wavy kelp, some bright green, some olive-brown, each growing from a dark blue-grey rounded rock. Space them unevenly across the full width. The rocks sit in one row with their bases 38-42% down from the top of the image, and the kelp grows up toward the top edge. Everything else, including the gaps between the leaves and the whole area below the rocks, is one perfectly flat solid magenta #FF00FF. No floor, no shadows, no gradient, no glow, no pink or purple in the plants or rocks. Crisp clean edges. No characters, no text.
```

### `bg/front-raw.png`
```
Same hand-painted cartoon style as the attached image, 16:9 landscape. Paint only close-up foreground framing: tall, very dark green kelp and dark rocks in the bottom-left and bottom-right corners, almost silhouettes. They stay within the outer 15% of the width on each side, grow up to about 70% of the image height, and are cut off by the bottom and side edges. The whole centre, top and bottom-middle is empty. Everything that is not kelp or rock is one perfectly flat solid magenta #FF00FF. No floor, no shadows, no gradient, no glow, no pink or purple in the plants or rocks. Crisp clean edges. No characters, no text.
```
