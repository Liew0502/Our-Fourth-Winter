# Our Fourth Winter

**[Open the live 3D demo](https://liew0502.github.io/Our-Fourth-Winter/)** · No installation required

Click to begin or press Enter. Press Esc to skip the introduction, then select a frame and use the arrow keys to explore. Visit all 12 memories and return to the gallery to unlock the letter. The public demo uses winter illustrations, fictional English and Chinese stories, and original music and sound effects. Press **M** to mute or unmute.

Create a little winter world filled with your favourite memories.

Travel through falling snow to a candlelit cabin, explore twelve framed photographs, then open a sealed letter by the Christmas tree. The included stories are fictional. You can try the whole experience before choosing your own photographs or adapting the text for an anniversary, birthday or another occasion.

## Features

- A procedural 3D village with moonlit trees, snowfall, warm windows and a flickering fireplace
- Cinematic camera paths from the village to the gallery and back
- Twelve interactive walnut frames with illustrated winter cards until you add photos
- English and Simplified Chinese captions, an animated envelope and a scrollable letter
- Configurable dates, messages, ending and optional music, ambience and sound effects
- Local playback without an internet connection after setup

## Experience Overview

Click to enter the village. In the gallery, select a frame and read at your own pace. A gold heart marks each memory you have visited. After all twelve, return to the gallery and choose **Continue**. Click the envelope to open the letter. Continue when ready to see the ending, revisit the gallery or start again.

## Technology Stack

Three.js renders the WebGL scene. JavaScript manages the camera, interactions and native browser audio. HTML and CSS present the bilingual text. Vite serves and bundles the application.

## Prerequisites

- Node.js 20.19+ in the 20.x line, or 22.12+ (Node.js 24 recommended)
- npm and Git for the commands below
- A modern WebGL 2 browser with hardware acceleration enabled. A landscape display works best.

## Installation

```sh
git clone https://github.com/Liew0502/Our-Fourth-Winter.git
cd Our-Fourth-Winter
npm ci
npm run dev
```

Open the local URL printed by Vite. Keep the terminal running while you explore.

## How to Personalise

Create **`src/private.local.js`** for personal edits. It is optional and ignored by Git. Start with this single default export and change only the fields you need.

```js
export default {
  config: {
    recipient: 'Your Name',
    recipientZh: '你的名字',
    sender: 'Your Name',
    startDate: '2014-01-15',
    anniversaryDate: '2018-01-15',
    opening: 'Step inside',
    openingZh: '走进小屋',
    ending: 'Here is to our next adventure.',
    endingZh: '期待我们的下一次冒险。'
  },
  memories: {
    '01': {
      title: { en: 'The first snowfall', zh: '初雪' },
      date: { en: 'January 2014', zh: '2014年1月' },
      description: {
        en: ['The whole street went quiet.', 'We left the first footprints.'],
        zh: ['整条街都安静了下来。', '雪地上留下了我们的第一串脚印。']
      }
    }
  },
  letter: {
    paragraphs: [
      { en: 'Thank you for making time for us.', zh: '谢谢你为我们留出时间。' }
    ]
  }
}
```

1. **Names.** Edit the three names in `config`. The default greeting, signature, envelope and closing wish use them automatically.
2. **Dates.** Use real calendar dates in `YYYY-MM-DD` format. UTC calendar days avoid daylight-saving shifts. The number of completed years determines the default titles and wishes. Leave `anniversaryNumber` at its default of `null` for automatic updates, or supply an integer to override it.
3. **Photographs.** Put your images in `public/photos/` and refresh. No image editor is required.
4. **Memories.** Add more keys from `'02'` through `'12'` under `memories`. Each description array contains one string per paragraph. Supply both languages when replacing a field. See [memories.js](src/memories.js) for chapter objects and the delayed `closing` on the final memory. Set `closing: null` to omit it.
5. **Letter.** Replace the paragraph array under `letter`. You can also override `greeting` and `closing` with English/Chinese pairs, or `sender` with a string. See [letter.js](src/letter.js).
6. **Music.** Add your own tracks to `public/audio/` using the names below.
7. **Opening and ending.** Edit `title`, `titleZh`, `opening`, `openingZh`, `ending`, `endingZh`, `wish` and `wishZh` under `config`. Use `envelope` and `envelopeZh` for short inscriptions. Templates such as `'To {recipient}'` and `'Our {winter} Winter'` are shown in [config.js](src/config.js). For a different occasion, also replace anniversary-specific letter paragraphs.

Restart Vite after creating the override file. Rebuild after any changes if you are using the production preview.

## Photograph Requirements

Use **3:4 portrait** images for the closest fit. Name them `01.jpg` through `12.jpg`, one per number, in `public/photos/`. JPEG, PNG and WebP also work with the same numeric stems. The upper row runs from 01 to 06, the lower row from 07 to 12.

Images retain their aspect ratio. Wide or tall images get padding so the entire image stays visible. Missing or unreadable files keep their illustrated cards.

## Audio Customisation

The Pages demo plays music after you start. For local playback, copy the seven MP3s from `demo-audio/` into `public/audio/`. Each file is optional. Place MP3s you have permission to use in `public/audio/` and reload the page.

| File | Purpose |
| --- | --- |
| `background.mp3` | Looping score with scene-dependent fades |
| `ending.mp3` | One-time score for the final departure |
| `wind.mp3` | Outdoor ambience |
| `fireplace.mp3` | Indoor ambience |
| `memory.mp3` | Photograph selection |
| `surprise.mp3` | Surprise invitation |
| `envelope.mp3` | Wax seal and envelope opening |

Relative levels are defined at the top of [audio.js](src/audio.js).

## Controls

| Input | Action |
| --- | --- |
| Click / Enter | Begin the introduction |
| Mouse | Hover over frames, select photos, open the envelope and use on-screen controls |
| Left / right arrows | Previous / next memory |
| Escape | Skip to the gallery or return from a memory |
| Space | Pause or resume the introduction or final departure |
| M | Toggle sound for this browser session |
| R | Restart and clear viewed hearts |

**Development only.** Keys 1–4 select the aerial, exterior, interior and gallery inspection views with mouse orbit controls. Key 5 marks all memories viewed and opens the unlocked gallery. These shortcuts are disabled in production.

## Project Structure

```text
public/
  photos/                 Local gallery images
  audio/                  Optional MP3s
src/
  config.js               Names, dates and display text
  memories.js, letter.js  Bilingual examples
  main.js, cinematic.js   Rendering and camera direction
  environment.js, cabin.js, interior.js
  gallery.js, interaction.js, envelope.js, audio.js
index.html                Page, styling and controls
vite.config.js            Local media inventory
package.json, package-lock.json
```

## Production Build

```sh
npm run build
npm run preview
```

Open the printed preview URL. The `dist/` directory contains the HTML, bundled JavaScript and files copied from `public/`. The preview uses the latest build.

## Offline Usage

Run `npm ci` while online first. Once dependencies are installed, both the development server and production preview work offline. Keep Node.js installed, start the server from the project directory and use its local HTTP address. Opening the HTML directly from disk can block modules and media paths.

## Privacy

The public examples contain no personal photographs or private recordings. Keep your personal captions and letter in the local override. Git ignores that file, photos, audio and build output by default. Check `git status` and `git diff --cached` before publishing. Ignore rules do not remove files already committed or erase history.

**A build can expose private material.** Vite bundles local text and copies the contents of `public/`, including ignored files. Anyone with access to a deployment or shared build can retrieve these assets. Review permissions, consent and embedded metadata before sharing. Never store secrets in browser code.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| An illustration remains | Check the numeric filename, extension and folder. Remove duplicate numbers or hidden double extensions, then reload. |
| No audio | Check the exact lowercase MP3 names and the speaker icon. Click to begin so the browser permits playback. |
| Changes are missing | Restart the dev server or rebuild before running preview again. |
| Blank scene | Check WebGL 2 availability, hardware acceleration and graphics drivers. |
| Slow rendering | Close other GPU-heavy applications or reduce the browser window size. |

## Licence and Credits

The demo soundtrack and effects were generated with OpenAI Sound for this experience. The MIT licence applies to the code only. The project source is available under the [MIT licence](LICENSE). [Three.js](https://github.com/mrdoob/three.js) and [Vite](https://github.com/vitejs/vite) are MIT-licensed projects. Third-party dependencies retain their own licences. The project licence does not grant rights to any photos, recordings or music you add.
