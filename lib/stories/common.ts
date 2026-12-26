// Screen words that every place shares. A place's own words are in its own file.
import type { Language } from "../languages";
export type Words<L extends Language = Language> = Record<L, string>;

export const NAMES: Words = { "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "od-IN": "ଓଡ଼ିଆ", "mr-IN": "मराठी", "hi-IN": "हिन्दी", "en-IN": "English" };

export const COMMON = {
  mic: { "te-IN": "మైక్ ఆన్ చేయి", "kn-IN": "ಮೈಕ್ ಆನ್ ಮಾಡು", "od-IN": "ମାଇକ୍ ଅନ୍ କର", "mr-IN": "माइक चालू कर", "hi-IN": "माइक चालू करो", "en-IN": "Turn on the mic" },
  micOn: { "te-IN": "వింటున్నాను", "kn-IN": "ಕೇಳುತ್ತಿದ್ದೇನೆ", "od-IN": "ଶୁଣୁଛି", "mr-IN": "ऐकतोय", "hi-IN": "सुन रहा है", "en-IN": "Listening" },
  micNo: { "te-IN": "మైక్ లేదు. ఫర్వాలేదు, నొక్కు లేదా టైప్ చేయి.", "kn-IN": "ಮೈಕ್ ಇಲ್ಲ. ಪರವಾಗಿಲ್ಲ, ಒತ್ತು ಅಥವಾ ಟೈಪ್ ಮಾಡು.", "od-IN": "ମାଇକ୍ ନାହିଁ। କିଛି କଥା ନାହିଁ, ଦବାଅ କିମ୍ବା ଲେଖ।", "mr-IN": "माइक नाही. हरकत नाही, दाब किंवा लिही.", "hi-IN": "माइक नहीं मिला। कोई बात नहीं, दबाओ या लिखो।", "en-IN": "No microphone. That's fine: tap or type." },
  speak: { "te-IN": "మాట్లాడు", "kn-IN": "ಮಾತನಾಡು", "od-IN": "କୁହ", "mr-IN": "बोल", "hi-IN": "बोलो", "en-IN": "Speak" },
  stopSpeak: { "te-IN": "అయిపోయింది", "kn-IN": "ಮುಗಿಯಿತು", "od-IN": "ସରିଲା", "mr-IN": "बोलून झालं", "hi-IN": "बोल लिया", "en-IN": "Done" },
  hearing: { "te-IN": "వింటున్నాను...", "kn-IN": "ಕೇಳುತ್ತಿದ್ದೇನೆ...", "od-IN": "ଶୁଣୁଛି...", "mr-IN": "मी ऐकतोय...", "hi-IN": "मैं सुन रहा हूँ...", "en-IN": "I am listening..." },
  send: { "te-IN": "చెప్పు", "kn-IN": "ಹೇಳು", "od-IN": "ପଠାଅ", "mr-IN": "सांग", "hi-IN": "कहो", "en-IN": "Say it" },
  noHear: { "te-IN": "నాకు వినపడలేదు. మళ్లీ చెప్పు, లేదా కింద నొక్కు.", "kn-IN": "ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳು, ಅಥವಾ ಕೆಳಗೆ ಒತ್ತು.", "od-IN": "ମୋତେ ଶୁଭିଲା ନାହିଁ। ଆଉ ଥରେ କୁହ, କିମ୍ବା ତଳେ ଦବାଅ।", "mr-IN": "मला ऐकू आलं नाही. पुन्हा बोल, किंवा खाली दाब.", "hi-IN": "सुनाई नहीं दिया। फिर बोलो, या नीचे दबाओ।", "en-IN": "I did not hear that. Say it again, or tap below." },
  broken: { "te-IN": "ఇప్పుడు జవాబు రాలేదు. మళ్లీ ప్రయత్నించు, లేదా నొక్కు.", "kn-IN": "ಈಗ ಉತ್ತರ ಬರಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು, ಅಥವಾ ಒತ್ತು.", "od-IN": "ଏବେ ଉତ୍ତର ଆସିଲା ନାହିଁ। ଆଉ ଥରେ ଚେଷ୍ଟା କର, କିମ୍ବା ଦବାଅ।", "mr-IN": "आत्ता उत्तर आलं नाही. पुन्हा प्रयत्न कर, किंवा दाब.", "hi-IN": "अभी जवाब नहीं आया। फिर कोशिश करो, या दबाओ।", "en-IN": "No answer just now. Try again, or tap." },
  soundOn: { "te-IN": "శబ్దం ఆన్", "kn-IN": "ಸದ್ದು ಆನ್", "od-IN": "ଶବ୍ଦ ଅନ୍", "mr-IN": "आवाज चालू", "hi-IN": "आवाज़ चालू", "en-IN": "Sound on" },
  soundOff: { "te-IN": "శబ్దం ఆఫ్", "kn-IN": "ಸದ್ದು ಆಫ್", "od-IN": "ଶବ୍ଦ ଅଫ୍", "mr-IN": "आवाज बंद", "hi-IN": "आवाज़ बंद", "en-IN": "Sound off" },
  finish: { "te-IN": "ముద్ర తీసుకో", "kn-IN": "ಮುದ್ರೆ ಪಡೆ", "od-IN": "ମୋହର ନିଅ", "mr-IN": "शिक्का घे", "hi-IN": "मुहर लो", "en-IN": "Get your stamp" },
  again: { "te-IN": "మళ్లీ ఆడు", "kn-IN": "ಮತ್ತೆ ಆಡು", "od-IN": "ଆଉ ଥରେ ଖେଳ", "mr-IN": "पुन्हा खेळ", "hi-IN": "फिर से खेलो", "en-IN": "Play again" },
  map: { "te-IN": "పటం", "kn-IN": "ನಕ್ಷೆ", "od-IN": "ମାନଚିତ୍ର", "mr-IN": "नकाशा", "hi-IN": "नक़्शा", "en-IN": "Map" },
  source: { "te-IN": "ఆధారం", "kn-IN": "ಆಧಾರ", "od-IN": "ଉତ୍ସ", "mr-IN": "स्रोत", "hi-IN": "स्रोत", "en-IN": "Source" },
  real: { "te-IN": "అసలు స్థలం చూడు", "kn-IN": "ನಿಜವಾದ ಜಾಗ ನೋಡು", "od-IN": "ଅସଲି ଜାଗା ଦେଖ", "mr-IN": "खरी जागा बघ", "hi-IN": "असली जगह देखें", "en-IN": "See the real place" },
} satisfies Record<string, Words>;
