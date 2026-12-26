# Know My India

Clap, whisper and play your way through India's monuments. Pick one on the map, try it, then explain to the guide why it works, in your own language.

**Try it: [knowmyindia-eight.vercel.app](https://knowmyindia-eight.vercel.app)**

![Five guides to choose from, each with the name of their language](docs/screens/guides-desktop.png)

Made for the Sarvam Year-End Hackathon, track "Learn a New Skill".

## How it works
1. **Pick a guide.** Each guide speaks one language. They bow, say hello, and stay with you for the whole trip. You can change guide at any time and keep your stamps.
2. **Choose a place.** On the map the guide suggests one. Say yes, no or another name, or just tap.
3. **Try it.** Every monument does something. Make it happen.
4. **Explain it.** The guide asks why it worked. Speak, type or tap an answer. If you are close, the guide helps you get there.
5. **Get your stamp**, with three facts, their sources and a link to the real place on Google Maps.

| Guide | Language |
|---|---|
| Meera | Hindi |
| Asha | English |
| Kathir | Tamil |
| Lakshmi | Telugu |
| Kiran | Kannada |

![The map, where Asha suggests a place](docs/screens/map-desktop.png)

| Place | What you do |
|---|---|
| Golconda Fort | Clap at the gate, and the warning climbs the hill |
| Gol Gumbaz | Whisper to the wall, and a friend hears it across the gallery |
| Konark Sun Temple | Move the sun, and read the time from the shadow |
| Daulatabad Fort | Say left or right, and find the way through a dark passage |
| Hawa Mahal | Open the windows: cool the room, but stay hidden |
| Vitthala Temple, Hampi | Copy a tune on the stone columns |

Every place is open with every guide. Everything also works by tapping, with no microphone and no sound.

<img src="docs/screens/golconda-phone.png" width="240" alt="Golconda in Telugu: the lamp is lit, and Lakshmi asks why"> <img src="docs/screens/daulatabad-phone.png" width="240" alt="Daulatabad in Hindi: Meera asks left or right in the dark"> <img src="docs/screens/hawa-mahal-phone.png" width="240" alt="Hawa Mahal in Tamil: Kathir and the small windows">

## Run it
    npm install
    npm run dev

Open [localhost:3000](http://localhost:3000). Add a language to the address to have that guide ready, as in `/?lang=ta`.

It starts in practice mode, with prewritten replies and no Sarvam calls. The guides' saved lines still play. To use the real thing, make a file called `.env.local` with these two lines. Git ignores it.

    SARVAM_API_KEY=your key
    SARVAM_MOCK=0

`npm run check` runs the type check, the tests, a search for leaked keys and the build.

## What Sarvam does
- **Saaras v4** hears the visitor, in the guide's language
- **Sarvam 105B** replies as the guide, checks the visitor's explanation, and understands what they say on the map. It also notices when they speak another guide's language, so the app can offer that guide. It wrote each guide's hello
- **Bulbul v4 Flash** is every voice. Lines that never change were recorded once and are in `public/audio`. Only new replies are spoken live
- **Mayura v1** makes the first draft when the words are translated. The live app does not use it

## Add a language
Every word the visitor sees or hears is in `content/`, one file for each language. `en.json` is the master.

1. Add the guide to `lib/guides.ts`: language, name, two voices and a theme. Draw them in `app/guide/Figure.tsx`, and give the theme its colours and border in `app/guide/themes.css`.
2. Run `node scripts/words.mjs ta` (with your language's tag). It drafts `content/ta.json`. Add that file to `lib/content.ts`.
3. Correct the words, then run `node scripts/voices.mjs ta`. It makes the hello and records the lines that never change.
4. When a speaker has read everything, set `"checked": true` in the language's file.

Both scripts need a Sarvam key and Node 22.18 or newer. A language that is not in `lib/languages.ts` needs a line there too, and a new script needs a font in `app/layout.tsx`. The plain words for yes, no, left, right and so on are in `lib/stories/`.

**A language stays closed on the public site until a speaker has read it.** Until then it opens only in development and in preview builds. No language is marked as read yet.

## What is real
The guides are invented characters, and so are the stories in the games. The app says so. The facts and their sources are in `lib/places.ts`.

## Credits
**Drawings and sounds.** Every picture is SVG code made for this project, with no photos. The clap, whisper, echo and stone notes are made by code in the browser. There is no music. Photos on Wikimedia Commons were looked at to learn what the monuments look like, but none is used here.

**Map.** Source: Survey of India, Government of India. We simplified its [outline of India](https://surveyofindia.gov.in/pages/outline-maps-of-india). Survey of India holds the copyright. Its [terms for this file](https://surveyofindia.gov.in/documents/ibd-vectorformat.pdf) allow individual, educational, research and website use, but no commercial use.

**Fonts.** The [Anek](https://github.com/EkType/Anek) family (The Anek Project Authors), from Google Fonts, under the SIL Open Font License 1.1.

**Libraries.** [Next.js](https://github.com/vercel/next.js), [React](https://github.com/facebook/react), [Zod](https://github.com/colinhacks/zod) and [Vitest](https://github.com/vitest-dev/vitest) use the MIT licence. [TypeScript](https://github.com/microsoft/TypeScript) uses Apache 2.0. Next.js also brings in browser data from [caniuse.com](https://caniuse.com) (CC BY 4.0).

**Sarvam models.** Saaras v4, Sarvam 105B, Bulbul v4 Flash and Mayura v1, used through the [Sarvam API](https://docs.sarvam.ai). All the voices are AI.

**History and science sources**
- Golconda: [Hyderabad district, Government of Telangana](https://hyderabad.telangana.gov.in/tourist-place/golconda-fort/), [Sonic Wonders](https://www.sonicwonders.org/golkonda-india/)
- Gol Gumbaz: [Archaeological Survey of India, Dharwad Circle](https://www.asidharwadcircle.in/monument/the-gol-gumbaz/), [Incredible India](https://incredibleindia.gov.in/en/karnataka/vijayapura/gol-gumbaz), [Sonic Wonders](https://www.sonicwonders.org/gol-gumbaz-mausoleum-bijapur-india/)
- Konark: [Archaeological Survey of India](https://asi.nic.in/pages/WorldHeritageKonarak), [Incredible India](https://www.incredibleindia.gov.in/en/odisha/puri/konark-temple), [Google Arts & Culture](https://artsandculture.google.com/story/QQWBA0GilmjVKA), [The Tribune](https://www.tribuneindia.com/news/archive/travel/the-chariot-of-the-sun-216821)
- Daulatabad: [Maharashtra Tourism](https://maharashtratourism.gov.in/?p=8191). The route in the game is invented
- Hawa Mahal: [Incredible India](https://www.incredibleindia.gov.in/en/rajasthan/jaipur/hawa-mahal)
- Hampi: [Physics Today](https://physicstoday.aip.org/news/musical-pillars-made-of-solid-granite). The notes in the game are made by code. They are not recordings of the real pillars

**AI tools.** This project was built with the help of AI: Claude Code (Anthropic) helped write the code, the drawings, the guides' lines and their translations.
