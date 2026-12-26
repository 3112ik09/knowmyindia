# Know My India

India's monuments do things. Pick one on the map, try it, then explain to the guide why it works, in your own language.

![The map](docs/screens/map-desktop.png)

Made for the Sarvam Year-End Hackathon, track "Learn a New Skill".

| Place | What you do | Languages |
|---|---|---|
| Golconda Fort | Clap at the gate, and the warning climbs the hill | Telugu, Hindi, English |
| Gol Gumbaz | Whisper to the wall, and a friend hears it across the gallery | Kannada, Hindi, English |
| Konark Sun Temple | Move the sun, and read the time from the shadow | Odia, Hindi, English |

Everything also works by tapping, with no microphone and no sound.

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

## Map
The outline of India comes from the [Survey of India](https://surveyofindia.gov.in/pages/outline-maps-of-india), which holds the copyright. Its terms allow educational and website use, not commercial use.
