# Know My India

India's monuments do things. Clap at Golconda and see the warning climb the hill.

Made for the Sarvam Year-End Hackathon, track "Learn a New Skill".

**Status:** Golconda is playable at `/place/golconda`, in Telugu, Hindi and English. The map, Gol Gumbaz and Konark are next.

## Run it
    npm install
    cp .env.example .env.local
    npm run dev

It starts in mock mode, with prewritten replies and no Sarvam calls. To use the real voice, add your key to `.env.local` and set `SARVAM_MOCK=0`.

## What Sarvam does
- **Saaras v4** hears the visitor
- **Sarvam 105B** replies as the guide, and checks the visitor's explanation
- **Bulbul v4 Flash** speaks the reply

Guides are invented characters. Every fact and its source is in `lib/places.ts`.
