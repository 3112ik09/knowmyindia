# Know My India

**A playful gateway to India. Step inside its monuments, dances and music, with a guide who speaks your language.**

You never only read. You clap, whisper, dance and play, and India answers.

**Try it: [knowmyindia-eight.vercel.app](https://knowmyindia-eight.vercel.app)**

## Try it in one minute

- **English:** https://knowmyindia-eight.vercel.app/?lang=en&place=hawa-mahal
- **Hindi:** https://knowmyindia-eight.vercel.app/?lang=hi&place=hawa-mahal

1. Open a link and press the button to start. Then press **Open small windows** until they are all open.
2. The guide asks why there are hundreds of small windows. Type `because cool wind can come inside`.
3. That is half the answer, so the guide asks for the missing half. Answer again, for example `and nobody outside can see the queen`. You can also press **Speak** and say it.
4. Press **How did Asha know?** (Meera in Hindi) to see what the app heard, how it judged your answer, and which Sarvam product did each step.

## Product launch video

[![Watch the launch video on YouTube](docs/video/poster-launch.jpg)](https://youtu.be/FuiJaeCDPGw)

**[Watch the launch video on YouTube](https://youtu.be/FuiJaeCDPGw)** (1 minute 9 seconds)

| More videos | |
|---|---|
| [Short launch video](docs/video/know-my-india-launch.mp4), 52 seconds | The idea, the guides, the three doors and Golconda |
| [<img src="docs/video/poster-day2.jpg" width="240" alt="The three painted doors"><br>Day 2 update](docs/video/know-my-india-day2.mp4), 56 seconds | The three doors, the monuments, the languages, Garba and the Tabla |
| [<img src="docs/video/poster.jpg" width="240" alt="Golconda in Hindi"><br>First video](docs/video/know-my-india.mp4), 55 seconds | The monuments, with the older first screen |

![The welcome page: the sun rises behind six monuments, with one button, Pick a guide](docs/screens/welcome-desktop.png)

Made for the Sarvam Year-End Hackathon, track "Open Initiative".

## How it works
The app opens on a sunrise over six of its seven monuments. Tap one for a small surprise, or press the button to start.

1. **Pick a guide.** Each guide speaks one language. They bow, say hello, and stay with you for the whole trip. You can change guide at any time and keep your stamps.
2. **Choose a door, then a place.** Three painted doors lead to monuments, dances and music. On the map the guide suggests a place. Say yes, no or another name, or just tap.
3. **Try it.** Every monument does something. Make it happen.
4. **Explain it.** At a monument, the guide asks why it worked. Speak or type your answer. **Need a hint?** shows three answers to tap. If you are close, the guide helps you get there.
5. **Get your stamp**, with three facts, their sources and a link to the real place on Google Maps.

![Eleven guides to choose from, each with the name of their language](docs/screens/guides-desktop.png)

| Guide | Language |
|---|---|
| Meera | Hindi |
| Asha | English |
| Kathir | Tamil |
| Lakshmi | Telugu |
| Kiran | Kannada |
| Mukta | Marathi |
| Anik | Bengali |
| Hetal | Gujarati |
| Anoop | Malayalam |
| Jeet | Punjabi |
| Lipi | Odia |

These are the 11 languages that Sarvam's voices can speak. No native speaker outside the project is known to have checked Tamil, Telugu, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi or Odia yet. If a line sounds wrong in yours, please open an issue.

![The map, where Asha suggests a place](docs/screens/map-desktop.png)

### Monuments

| Place | What you do |
|---|---|
| Golconda Fort | Clap at the gate, and the warning climbs the hill |
| Gol Gumbaz | Whisper to the wall, and a friend hears it across the gallery |
| Konark Sun Temple | Move the sun, and read the time from the shadow |
| Daulatabad Fort | Say left or right, and find the way through a dark passage |
| Hawa Mahal | Open the windows: cool the room, but stay hidden |
| Vitthala Temple, Hampi | Copy a tune on the stone columns |
| Taj Mahal, Agra | Shake a clay model and keep the tomb safe |

### Dances and music
There is no question here. You just join in.

| Place | What you do |
|---|---|
| Garba, Gujarat | Clap along, and more people join the circle |
| Bhangra, Punjab | Dance in the field |
| Bihu, Assam | Open the flowers |
| Bharatanatyam, Tamil Nadu | Clap for the dancer |
| Ghoomar, Rajasthan | Spin the skirts |
| Cheraw, Mizoram | Clap the bamboo |
| Dollu Kunitha, Karnataka | Wake the big drums |
| Tabla, played across India | Tap the drums, say "na na ge na", then make your own tune |
| Ektara, West Bengal | Pluck the one string |
| Bansuri, played across India | Cover the holes |
| Sitar, played across India | Pluck the strings |
| Santoor, Kashmir | Tap the strings |
| Jal Tarang, played across India | Tap the water bowls |
| Shehnai, played across India | Play the wedding tune |

Every monument, dance and instrument works with every guide, in all 11 languages. Everything also works by tapping, with no microphone and no sound.

<img src="docs/screens/golconda-phone.png" width="240" alt="Golconda in Telugu: the lamp is lit, and Lakshmi asks why"> <img src="docs/screens/daulatabad-phone.png" width="240" alt="Daulatabad in Hindi: Meera asks left or right in the dark"> <img src="docs/screens/hawa-mahal-phone.png" width="240" alt="Hawa Mahal in Tamil: Kathir and the small windows"> <img src="docs/screens/taj-mahal-phone.png" width="240" alt="Taj Mahal in Marathi: the clay towers have fallen, and Mukta asks why the tomb is safe">

## Run it
    npm install
    npm run dev

Open [localhost:3000](http://localhost:3000). Add a language to the address to skip the welcome and have that guide ready, as in `/?lang=ta`, and a place to open it at once, as in `/?lang=ta&place=konark`. The Share button after a stamp makes a picture with such a link.

It starts in practice mode, with prewritten replies and no Sarvam calls. The guides' saved lines still play. To use the real thing, make a file called `.env.local` with this line, and start it with `npm run dev:live`. Git ignores the file.

    SARVAM_API_KEY=your key

`npm run check` runs the type check, the tests, a search for leaked keys and the build.

To stop all live Sarvam calls on a public site, set `SARVAM_OFF=1` and deploy again. The app then says that it can't listen or reply for now, and everything still works by tapping.

## Test the guide
`measure/explanations.json` has 60 explanations, each labelled as right, half right, wrong or not an answer. Claude Code helped write them and their labels. `measure/run.ts` sends them through the same judging code as the app and compares the results.

    npm run measure -- --dry

This makes no calls. A real run spends Sarvam credit and must be asked for with `--yes-spend-credit`. We have not done the full real run yet, so there is no score here.

Two more scripts in `measure/` use Google's Gemini as a pretend visitor and as a second opinion on the labels. They are only for testing. The app itself uses only Sarvam's models.

## What Sarvam does
- **Saaras v4** hears the visitor, in the guide's language
- **Sarvam Prism** judges the visitor's explanation at a monument: right, half right, wrong, or not an answer. It gives a probability, and it counts only from 80% up
- **Sarvam 105B** replies as the guide, judges the explanation itself when Prism is unsure or fails, and understands what they say on the map. It also notices when they speak another guide's language, so the app can offer that guide. It wrote each guide's hello
- **Bulbul v4 Flash** is every voice. Lines that never change were recorded once and are in `public/audio`. Only new replies are spoken live
- **Mayura v1** makes the first draft when the words are translated. The live app does not use it

## Add a language
Every word the visitor sees or hears is in `content/`, one file for each language. `en.json` is the master.

1. Add the guide to `lib/guides.ts`: language, name, two voices and a theme. Draw them in `app/guide/Figure.tsx`, and give the theme its colours and border in `app/guide/themes.css`.
2. Run `node scripts/words.mjs ta` (with your language's tag). It drafts `content/ta.json`. Add that file to `lib/content.ts`.
3. Correct the words, then run `node scripts/voices.mjs ta`. It makes the hello and records the lines that never change.
4. When the words are approved, best of all by a native speaker, set `"checked": true` in the language's file.

Both scripts need a Sarvam key and Node 22.18 or newer. A language that is not in `lib/languages.ts` needs a line there too, and a new script needs a font in `app/layout.tsx`. The plain words for yes, no, left, right and so on are in `lib/stories/`.

**A new language stays closed on the public site until its words are approved**, with `"checked": true`. Until then it opens only in development and in preview builds. All 11 languages are open now.

## What is real
The guides are invented characters, and so are the stories in the games. The app says so. The history and science are real, and [SOURCES.md](SOURCES.md) lists where they come from.

## Credits
- **Hearing, replies and voices:** [Sarvam AI](https://docs.sarvam.ai). All the voices are AI.
- **Map:** our own simplified drawing, based on the official outline from Survey of India, Government of India.
- **Fonts:** [Anek](https://github.com/EkType/Anek), under the SIL Open Font License.
- **Built with:** Claude Code (Anthropic), which helped write the code, the drawings, the guides' lines and their translations.

Every picture is drawn in code for this project. The history, science and map sources are in [SOURCES.md](SOURCES.md).
