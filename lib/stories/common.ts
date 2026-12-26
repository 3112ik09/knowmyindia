// Screen words that every place shares. A place's own words are in its own file.
import type { Language } from "../languages";
export type Words<L extends Language = Language> = Record<L, string>;

export const NAMES: Words = { "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "od-IN": "ଓଡ଼ିଆ", "hi-IN": "हिन्दी", "en-IN": "English" };

export const COMMON = {
  mic: { "te-IN": "మైక్ ఆన్ చేయి", "kn-IN": "ಮೈಕ್ ಆನ್ ಮಾಡು", "od-IN": "ମାଇକ୍ ଅନ୍ କର", "hi-IN": "माइक चालू करो", "en-IN": "Turn on the mic" },
  micOn: { "te-IN": "వింటున్నాను", "kn-IN": "ಕೇಳುತ್ತಿದ್ದೇನೆ", "od-IN": "ଶୁଣୁଛି", "hi-IN": "सुन रहा है", "en-IN": "Listening" },
  micNo: { "te-IN": "మైక్ లేదు. ఫర్వాలేదు, నొక్కు లేదా టైప్ చేయి.", "kn-IN": "ಮೈಕ್ ಇಲ್ಲ. ಪರವಾಗಿಲ್ಲ, ಒತ್ತು ಅಥವಾ ಟೈಪ್ ಮಾಡು.", "od-IN": "ମାଇକ୍ ନାହିଁ। କିଛି କଥା ନାହିଁ, ଦବାଅ କିମ୍ବା ଲେଖ।", "hi-IN": "माइक नहीं मिला। कोई बात नहीं, दबाओ या लिखो।", "en-IN": "No microphone. That's fine: tap or type." },
  speak: { "te-IN": "మాట్లాడు", "kn-IN": "ಮಾತನಾಡು", "od-IN": "କୁହ", "hi-IN": "बोलो", "en-IN": "Speak" },
  stopSpeak: { "te-IN": "అయిపోయింది", "kn-IN": "ಮುಗಿಯಿತು", "od-IN": "ସରିଲା", "hi-IN": "बोल लिया", "en-IN": "Done" },
  hearing: { "te-IN": "వింటున్నాను...", "kn-IN": "ಕೇಳುತ್ತಿದ್ದೇನೆ...", "od-IN": "ଶୁଣୁଛି...", "hi-IN": "मैं सुन रहा हूँ...", "en-IN": "I am listening..." },
  send: { "te-IN": "చెప్పు", "kn-IN": "ಹೇಳು", "od-IN": "ପଠାଅ", "hi-IN": "कहो", "en-IN": "Say it" },
  noHear: { "te-IN": "నాకు వినపడలేదు. మళ్లీ చెప్పు, లేదా కింద నొక్కు.", "kn-IN": "ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳು, ಅಥವಾ ಕೆಳಗೆ ಒತ್ತು.", "od-IN": "ମୋତେ ଶୁଭିଲା ନାହିଁ। ଆଉ ଥରେ କୁହ, କିମ୍ବା ତଳେ ଦବାଅ।", "hi-IN": "सुनाई नहीं दिया। फिर बोलो, या नीचे दबाओ।", "en-IN": "I did not hear that. Say it again, or tap below." },
  broken: { "te-IN": "ఇప్పుడు జవాబు రాలేదు. మళ్లీ ప్రయత్నించు, లేదా నొక్కు.", "kn-IN": "ಈಗ ಉತ್ತರ ಬರಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು, ಅಥವಾ ಒತ್ತು.", "od-IN": "ଏବେ ଉତ୍ତର ଆସିଲା ନାହିଁ। ଆଉ ଥରେ ଚେଷ୍ଟା କର, କିମ୍ବା ଦବାଅ।", "hi-IN": "अभी जवाब नहीं आया। फिर कोशिश करो, या दबाओ।", "en-IN": "No answer just now. Try again, or tap." },
  soundOn: { "te-IN": "శబ్దం ఆన్", "kn-IN": "ಸದ್ದು ಆನ್", "od-IN": "ଶବ୍ଦ ଅନ୍", "hi-IN": "आवाज़ चालू", "en-IN": "Sound on" },
  soundOff: { "te-IN": "శబ్దం ఆఫ్", "kn-IN": "ಸದ್ದು ಆಫ್", "od-IN": "ଶବ୍ଦ ଅଫ୍", "hi-IN": "आवाज़ बंद", "en-IN": "Sound off" },
  finish: { "te-IN": "ముద్ర తీసుకో", "kn-IN": "ಮುದ್ರೆ ಪಡೆ", "od-IN": "ମୋହର ନିଅ", "hi-IN": "मुहर लो", "en-IN": "Get your stamp" },
  again: { "te-IN": "మళ్లీ ఆడు", "kn-IN": "ಮತ್ತೆ ಆಡು", "od-IN": "ଆଉ ଥରେ ଖେଳ", "hi-IN": "फिर से खेलो", "en-IN": "Play again" },
  map: { "te-IN": "పటం", "kn-IN": "ನಕ್ಷೆ", "od-IN": "ମାନଚିତ୍ର", "hi-IN": "नक़्शा", "en-IN": "Map" },
  source: { "te-IN": "ఆధారం", "kn-IN": "ಆಧಾರ", "od-IN": "ଉତ୍ସ", "hi-IN": "स्रोत", "en-IN": "Source" },
} satisfies Record<string, Words>;
