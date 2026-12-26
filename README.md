# Know My India

Clap, whisper and play your way through India's monuments. Pick one on the map, try it, then explain to the guide why it works, in your own language.

**Try it: [knowmyindia-eight.vercel.app](https://knowmyindia-eight.vercel.app)**

![The map](docs/screens/map-desktop.png)

Made for the Sarvam Year-End Hackathon, track "Learn a New Skill".

| Place | What you do | Languages |
|---|---|---|
| Golconda Fort | Clap at the gate, and the warning climbs the hill | Telugu, Hindi, English |
| Gol Gumbaz | Whisper to the wall, and a friend hears it across the gallery | Kannada, Hindi, English |
| Konark Sun Temple | Move the sun, and read the time from the shadow | Odia, Hindi, English |
| Daulatabad Fort | Say left or right, and find the way through a dark passage | Marathi, Hindi, English |
| Hawa Mahal | Open the windows: cool the room, but stay hidden | Hindi, English |
| Vitthala Temple, Hampi | Copy a tune on the stone columns | Kannada, Hindi, English |

Everything also works by tapping, with no microphone and no sound.

<img src="docs/screens/daulatabad-phone.png" width="240" alt="Daulatabad: left or right in the dark"> <img src="docs/screens/hawa-mahal-phone.png" width="240" alt="Hawa Mahal: opening the small windows"> <img src="docs/screens/hampi-phone.png" width="240" alt="Hampi: copying a tune on the stone columns">

## Run it
    npm install
    npm run dev

It starts in mock mode, with prewritten replies and no Sarvam calls. To use the real voice, make a file called `.env.local` with these two lines. Git ignores it.

    SARVAM_API_KEY=your key
    SARVAM_MOCK=0

## What Sarvam does
- **Saaras v4** hears the visitor
- **Sarvam 105B** replies as the guide, and checks the visitor's explanation
- **Bulbul v4 Flash** speaks the reply

Guides are invented characters. Every fact and its source is in `lib/places.ts`.

## Credits
**Drawings and sounds.** Every picture is SVG code made for this project, with no photos. The clap, whisper, echo and stone notes are made by code in the browser. There is no music and there are no sound files. Photos on Wikimedia Commons were looked at to learn what the monuments look like, but none is used here.

**Map.** Source: Survey of India, Government of India. We simplified its [outline of India](https://surveyofindia.gov.in/pages/outline-maps-of-india). Survey of India holds the copyright. Its [terms for this file](https://surveyofindia.gov.in/documents/ibd-vectorformat.pdf) allow individual, educational, research and website use, but no commercial use.

**Fonts.** All under the SIL Open Font License 1.1, from Google Fonts: [Mukta](https://fonts.google.com/specimen/Mukta) (Ek Type), [Yatra One](https://fonts.google.com/specimen/Yatra+One) (The Yatra Project Authors), and [Baloo Tammudu 2, Baloo Tamma 2 and Baloo Bhaina 2](https://github.com/EkType/Baloo2) (The Baloo 2 Project Authors).

**Libraries.** [Next.js](https://github.com/vercel/next.js), [React](https://github.com/facebook/react), [Zod](https://github.com/colinhacks/zod) and [Vitest](https://github.com/vitest-dev/vitest) use the MIT licence. [TypeScript](https://github.com/microsoft/TypeScript) uses Apache 2.0. Next.js also brings in browser data from [caniuse.com](https://caniuse.com) (CC BY 4.0).

**Sarvam models.** Saaras v4 (hearing), Sarvam 105B (replies) and Bulbul v4 Flash (voices), used through the [Sarvam API](https://docs.sarvam.ai). All the voices are AI.

**History and science sources**
- Golconda: [Hyderabad district, Government of Telangana](https://hyderabad.telangana.gov.in/tourist-place/golconda-fort/), [Sonic Wonders](https://www.sonicwonders.org/golkonda-india/)
- Gol Gumbaz: [Archaeological Survey of India, Dharwad Circle](https://www.asidharwadcircle.in/monument/the-gol-gumbaz/), [Incredible India](https://incredibleindia.gov.in/en/karnataka/vijayapura/gol-gumbaz), [Sonic Wonders](https://www.sonicwonders.org/gol-gumbaz-mausoleum-bijapur-india/)
- Konark: [Archaeological Survey of India](https://asi.nic.in/pages/WorldHeritageKonarak), [Incredible India](https://www.incredibleindia.gov.in/en/odisha/puri/konark-temple), [Google Arts & Culture](https://artsandculture.google.com/story/QQWBA0GilmjVKA), [The Tribune](https://www.tribuneindia.com/news/archive/travel/the-chariot-of-the-sun-216821)
- Daulatabad: [Maharashtra Tourism](https://maharashtratourism.gov.in/?p=8191). The route in the game is invented
- Hawa Mahal: [Incredible India](https://www.incredibleindia.gov.in/en/rajasthan/jaipur/hawa-mahal)
- Hampi: [Physics Today](https://physicstoday.aip.org/news/musical-pillars-made-of-solid-granite). The notes in the game are made by code. They are not recordings of the real pillars

**AI tools.** This project was built with the help of AI: Claude Code (Anthropic) helped write the code, the drawings, the guides' lines and their translations.
