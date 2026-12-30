<div align="center">

<img src="icons/logo.webp" width="180" alt="Kulit Kerang Ajaib logo: a purple conch shell with a pull ring">

# Puja Kerang Ajaib

**Ask the shell. Pull the ring. Accept your fate.**

A silly browser toy with a 3D magic conch that answers life's biggest questions, usually unhelpfully, in Indonesian.

### [▶ Play it now](https://puja-kerang-ajaib.vercel.app/)

<img src="docs/bubble-wipe.gif" width="720" alt="The title screen is covered by rising bubbles, which clear to reveal the conch on the sea floor">

</div>

> *Pikirkan pertanyaanmu. Kerang akan menentukan jawabannya.*
> (Think of your question. The shell will decide the answer.)

## What is this?

You have a hard decision to make. You could think it through, or you could ask a seashell.

Type a question or say it out loud, pull the ring, and let go. The cord winds back in, the shell thinks about it, and you get an answer such as **"Ya."**, **"Kurasa tidak."** or the wisest one of all, **"Tidak ada."**

| Ask and pull | Receive wisdom |
|---|---|
| ![The ring pulled up on its cord above the conch](docs/pull.webp) | ![The conch's answer in big yellow letters](docs/answer.webp) |

### Out of questions? Worship the shell.

You get five questions. When they run out, press **Puja Kerang Ajaib** and two devoted followers perform a six-second ritual that refills them.

![Two characters chanting on either side of the conch while the question counter refills](docs/ritual.webp)

You can also try **Beli Kredit** (buy credits). It is a joke shop: it takes no payment, contacts no payment service, and is always under maintenance.

### Collect achievements

There are ten, including one for pulling the ring too timidly and one for trying to pay a seashell with real money.

![The achievements list with some unlocked and some locked](docs/awards.webp)

<details>
<summary>All ten (spoilers)</summary>

| Achievement | How to get it |
|---|---|
| Salam, Kerang | Enter the game |
| Bukan Orang Asing | Sign in with a nickname |
| Sabda Pertama | Get your first answer |
| Tarikan Ragu-ragu | Pull the ring too short |
| Kebanyakan Tanya | Use up every question |
| Ululululu! | Finish a ritual |
| Dompet Nyaris Melayang | Try to pay |
| Tidak Ada. | Receive the wisest answer |
| Umat Setia | Get 10 answers |
| Kolektor Sabda | Hear all 8 answers |

</details>

### Fits on a phone

<p align="center">
<img src="docs/phone-title.webp" width="230" alt="Title screen at phone size">
<img src="docs/phone-answer.webp" width="230" alt="An answer at phone size">
<img src="docs/phone-ritual.webp" width="230" alt="The refill ritual at phone size">
</p>

## Run it

There is nothing to install or build. You need Python (or any static file server) and an internet connection, because three.js and the font load from CDNs.

```sh
git clone https://github.com/niamhramadhaan/Puja-Kerang-Ajaib.git
cd Puja-Kerang-Ajaib
python -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000>. On Windows you can double-click `start.bat` instead.

Opening `index.html` directly will not work, because browsers refuse to load the 3D model from a `file://` page.

## How to play

| Do this | To |
|---|---|
| Drag the ring and let go | Ask for an answer |
| Press **Tarik tali** or Enter | Do the same without dragging |
| Hold the ring or the microphone button | Speak your question, if your browser supports it |
| Drag the shell | Turn it around |

## The flow

```mermaid
flowchart LR
    T[Title screen] -->|Mulai| L[Pretend loading]
    L --> B[Bubble wipe]
    B --> Q[Ask a question]
    Q --> P[Pull the ring]
    P --> A[Answer]
    A -->|questions left| Q
    A -->|none left| E{Now what?}
    E -->|Puja Kerang Ajaib| R[Ritual refills 5]
    E -->|Beli Kredit| S[Shop is under maintenance]
    R --> Q
    S --> E
```

## Under the hood

It is plain HTML, CSS and JavaScript. The only library is [three.js](https://threejs.org/) 0.180.0. There is no framework, bundler, backend or account system.

### Pulling the ring

The [shell model](https://sketchfab.com/3d-models/magic-conch-shell-spongebob-fan-art-8a6fbc9fb3b041c4be4fef706654eb59) is a single mesh, so its ring could not move by itself. On load, the game splits the mesh by triangle index into a shell and a ring, throws away the modelled cord, and draws a new cylinder that stretches between them.

A small state machine then runs each pull:

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> orbit: drag the shell
    orbit --> idle: let go
    idle --> drag: grab the ring
    idle --> auto: button or Enter
    drag --> wind: let go
    auto --> wind: fully pulled
    wind --> idle: too short, no answer
    wind --> voicewait: speech still being read
    wind --> processing: long enough
    voicewait --> processing
    processing --> idle: answer shown
    state "voice-wait" as voicewait
```

The answer is random but never the same twice in a row.

### Living scenery

The background is three painted layers that shift at different speeds as you move the pointer. The kelp is one flat picture: `bg/current.js` cuts it into strips and bends each one with sine waves, keeping the roots still.

### The bubble wipe

One bubble is painted once, then stamped a few hundred times on a canvas. The bubbles rise with a solid band behind them, and the title is swapped for the game only when the band covers the whole screen. Time steps are capped, so a slow frame cannot skip past that moment and show the swap.

### Sound and voice

- Browsers usually block sound until you click or press a key, so the title music keeps retrying until it is allowed.
- The cord creaks only while it is being stretched, and goes quiet if you hold it still.
- The ritual is timed to its six-second chant. The shell glows brighter with each question it refills.
- Answers are read aloud only if your browser has an Indonesian voice. Otherwise they stay as text, because the wrong accent ruins the prophecy.

### Accessibility

- With **reduced motion** turned on, the bubble wipe, parallax and swaying kelp are switched off.
- Dragging is never required: the button and Enter key do the same thing.
- Answers and notices are announced to screen readers.

### Privacy

- The game has no server of its own and no analytics. The sign-in is pretend: your nickname and password are not sent or saved.
- Achievements are saved in your browser's `localStorage`. They include which answers you have heard, but not your questions.
- Voice input uses your browser's own speech recognition. Some browsers, including Chrome, send the audio to their own servers to turn it into text.
- three.js and the font are fetched from jsDelivr and Google Fonts.

## Project map

| Path | What it does |
|---|---|
| `index.html` | Page, 3D scene, ring pulling, answers and speech |
| `entry.js`, `entry.css` | Title screen, credits, pretend sign-in, bubble wipe |
| `tokens.js`, `tokens.css` | Question counter, ritual, joke shop |
| `gimmicks.js`, `gimmicks.css` | Pretend loading and achievements |
| `voice-input.js`, `voice-input.css` | Speaking your question |
| `ui-sfx.js` | Music and sound effects |
| `bg/` | Painted layers, kelp movement, ritual frames |
| `audio/` | Sound files and [their sources](audio/SOURCES.md) |

### Make it yours

- **Change the answers:** edit `ANSWERS` in `index.html`. The "Tidak Ada." achievement looks for that exact answer, so keep it or edit `gimmicks.js` too.
- **Add an achievement:** add a line to `AWARDS` in `gimmicks.js`, then call `window.conchAwards.unlock('your-id')` where it should happen.
- **Swap the 3D model:** read [AGENTS.md](AGENTS.md) first. The ring's position in the mesh is hard-coded.

Issues and pull requests are welcome. There are no automated tests, so please try your change at desktop and phone sizes.

## Credits and licence

**The code is [MIT licensed](LICENSE). The art, model and audio are not covered by that licence:**

| Asset | Source | Terms |
|---|---|---|
| 3D shell | [Magic conch shell Spongebob Fan Art](https://sketchfab.com/3d-models/magic-conch-shell-spongebob-fan-art-8a6fbc9fb3b041c4be4fef706654eb59) by [MALZman](https://sketchfab.com/malzman), ring separated so it can be pulled | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Bubble and water effects | el_boss, BMacZero, ristooooo1, mariethompson | CC0, see [sources](audio/SOURCES.md) |
| Shop icons | Based on [Lucide](https://lucide.dev/) | [ISC](CHECKOUT-ICONS.md) |
| `title-aloha-oe.mp3`, `ritual-chant.mp3`, `bubble-wipe.mp3` | SpongeBob-related clips | Belong to their respective owners. No licence is granted here; replace them before reusing this project. |
| `rope-stretch.mp3` | "Stretching Rope Sound Effect", original author not recorded | No licence is granted here; replace it before reusing this project |
| Logo, backgrounds and character art | Fan art of *SpongeBob SquarePants* | The characters and designs belong to their owners, so no licence is granted here |

This is an unofficial, non-commercial fan project. It is not affiliated with or endorsed by Nickelodeon, Paramount or the makers of *SpongeBob SquarePants*. If you own something here and want it removed, please open an issue.

<div align="center">

**Puja Kerang Ajaib!** 🐚

</div>
