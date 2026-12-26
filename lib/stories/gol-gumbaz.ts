// Everything said at Gol Gumbaz that is written in advance. Fatima and her friend are invented.
import type { Words } from "./common";
export type GumbazLanguage = "kn-IN" | "hi-IN" | "en-IN";
type W = Words<GumbazLanguage>;

/** The friend across the gallery. Never the same speaker as Fatima. */
export const FRIEND: W = { "kn-IN": "spoorthi_kn_customer", "hi-IN": "aarti_hi_customer", "en-IN": "aditi_en_stories" };

export const LINES = {
  ready: {
    "kn-IN": "ಬಾ! ನನ್ನ ಗೆಳತಿ ಈ ದುಂಡು ಮೊಗಸಾಲೆಯ ಆಚೆ ಬದಿಯಲ್ಲಿದ್ದಾಳೆ. ಗೋಡೆಯ ಹತ್ತಿರ ಮೆಲ್ಲಗೆ ಪಿಸುಗುಟ್ಟು!",
    "hi-IN": "आओ! मेरी सहेली इस गोल गलियारे के उस पार खड़ी है। दीवार के पास धीरे से फुसफुसाओ!",
    "en-IN": "Come! My friend is far across this round gallery. Whisper to her, close to the wall!",
  },
  shout: {
    "kn-IN": "ಅಯ್ಯೋ, ಜೋರಾಯ್ತು! ಇಲ್ಲಿ ಪ್ರತಿ ಸದ್ದೂ ಮತ್ತೆ ಮತ್ತೆ ಮೊಳಗುತ್ತೆ. ಈಗ ಮೆಲ್ಲಗೆ ಪಿಸುಗುಟ್ಟಿ ನೋಡು.",
    "hi-IN": "अरे, बहुत ज़ोर से! यहाँ हर आवाज़ बार-बार गूँजती है। अब धीरे से फुसफुसाकर देखो।",
    "en-IN": "Oh, too loud! Every sound echoes here, again and again. Now try a soft whisper.",
  },
  heard: {
    "kn-IN": "ಕೇಳಿಸಿತು! ನನ್ನ ಪಕ್ಕದಲ್ಲೇ ನಿಂತು ಹೇಳಿದ ಹಾಗಿತ್ತು!",
    "hi-IN": "सुन लिया! लगा जैसे तुम मेरे बिल्कुल पास खड़े हो!",
    "en-IN": "I heard you! It was as if you were standing right next to me!",
  },
  why: {
    "kn-IN": "ಅಷ್ಟು ದೂರ, ಬರೀ ಒಂದು ಪಿಸುಮಾತು! ನೀನೇ ಹೇಳು, ಅದು ಅವಳನ್ನು ಹೇಗೆ ತಲುಪಿತು?",
    "hi-IN": "इतनी दूर, बस एक फुसफुसाहट! अब तुम बताओ, वह उस तक पहुँची कैसे?",
    "en-IN": "So far away, and only a whisper! Now you tell me: how did it reach her?",
  },
  yes: {
    "kn-IN": "ಹೌದು! ಸದ್ದು ದುಂಡು ಗೋಡೆಯ ಉದ್ದಕ್ಕೂ ಸಾಗುತ್ತೆ. ಅದಕ್ಕೇ ಅಷ್ಟು ದೂರವೂ ಕೇಳಿಸುತ್ತೆ. ಶಭಾಷ್!",
    "hi-IN": "बिल्कुल! आवाज़ गोल दीवार के साथ-साथ चलती है। इसीलिए इतनी दूर भी सुनाई देती है। शाबाश!",
    "en-IN": "Yes! The sound travels along the round wall. That is why it is heard so far away. Well done!",
  },
  middle: {
    "kn-IN": "ನಡುವೆ ಹೋಗಿದ್ದರೆ ಅದು ಚದುರಿ ಹೋಗ್ತಿತ್ತು. ಸದ್ದಿನ ದಾರಿ ನೋಡು, ಅದು ಯಾವುದರ ಪಕ್ಕ ಓಡಿತು?",
    "hi-IN": "बीच से जाती तो बिखर जाती। आवाज़ का रास्ता देखो, वह किसके साथ-साथ दौड़ी?",
    "en-IN": "Through the middle it would spread out and fade. Look at its path: what did it run beside?",
  },
  pipe: {
    "kn-IN": "ಕೊಳವೆ ಇಲ್ಲ, ಬರೀ ಕಲ್ಲು! ಸುತ್ತಲೂ ನೋಡು, ಈ ಗೋಡೆಯ ಆಕಾರ ಹೇಗಿದೆ?",
    "hi-IN": "कोई नली नहीं, बस दीवार है! चारों ओर देखो, इस दीवार का आकार कैसा है?",
    "en-IN": "No pipe, just the wall! Look all around you: what shape is it?",
  },
} satisfies Record<string, W>;
export type GumbazLine = keyof typeof LINES;

export const UI = {
  title: { "kn-IN": "ಪಿಸುಗುಟ್ಟುವ ಗೋಡೆ", "hi-IN": "फुसफुसाती दीवार", "en-IN": "The wall that whispers" },
  where: { "kn-IN": "ಗೋಲ ಗುಮ್ಮಟ, ವಿಜಯಪುರ", "hi-IN": "गोल गुंबद, विजयपुरा", "en-IN": "Gol Gumbaz, Vijayapura" },
  guide: { "kn-IN": "ಫಾತಿಮಾ, ಇಲ್ಲಿನ ಪಾಲಕಿ", "hi-IN": "फ़ातिमा, यहाँ की देखभाल करने वाली", "en-IN": "Fatima, caretaker" },
  friend: { "kn-IN": "ಫಾತಿಮಾಳ ಗೆಳತಿ", "hi-IN": "फ़ातिमा की सहेली", "en-IN": "Fatima's friend" },
  begin: { "kn-IN": "ಗೋಡೆಗೆ ಪಿಸುಗುಟ್ಟು", "hi-IN": "दीवार से फुसफुसाओ", "en-IN": "Whisper to the wall" },
  whisper: { "kn-IN": "ಪಿಸುಗುಟ್ಟು", "hi-IN": "फुसफुसाओ", "en-IN": "Whisper" },
  shout: { "kn-IN": "ಕೂಗು!", "hi-IN": "चिल्लाओ!", "en-IN": "Shout!" },
  mic: { "kn-IN": "ನಿಜವಾಗಿ ಪಿಸುಗುಟ್ಟು", "hi-IN": "सच में फुसफुसाओ", "en-IN": "Whisper for real" },
  running: { "kn-IN": "ಶ್... ಅದು ಗೋಡೆಯ ಉದ್ದಕ್ಕೂ ಓಡ್ತಿದೆ.", "hi-IN": "श्श... वह दीवार के साथ दौड़ रही है।", "en-IN": "Shh... it is running along the wall." },
  jumble: { "kn-IN": "ಓ... ಓ... ಓ... ಓ...", "hi-IN": "ओ... ओ... ओ... ओ...", "en-IN": "Oh... oh... oh... oh..." },
  thinking: { "kn-IN": "ಫಾತಿಮಾ ಯೋಚಿಸ್ತಿದ್ದಾಳೆ...", "hi-IN": "फ़ातिमा सोच रही है...", "en-IN": "Fatima is thinking..." },
  type: { "kn-IN": "ಫಾತಿಮಾಗೆ ಹೇಳು...", "hi-IN": "फ़ातिमा से कहो...", "en-IN": "Tell Fatima..." },
  yes: { "kn-IN": "ದುಂಡು ಗೋಡೆಯ ಉದ್ದಕ್ಕೂ ಸಾಗಿತು", "hi-IN": "गोल दीवार के साथ-साथ चली", "en-IN": "It ran along the round wall" },
  middle: { "kn-IN": "ನೇರವಾಗಿ ನಡುವೆ ಹೋಯಿತು", "hi-IN": "सीधे बीच से गई", "en-IN": "It went straight across" },
  pipe: { "kn-IN": "ಗೋಡೆಯಲ್ಲಿ ಕೊಳವೆ ಇದೆ", "hi-IN": "दीवार में नली है", "en-IN": "There is a pipe in the wall" },
  stamp: { "kn-IN": "ಗೋಡೆ ಪಿಸುಗುಟ್ಟಿತು", "hi-IN": "दीवार फुसफुसाई", "en-IN": "The wall whispered" },
  invented: {
    "kn-IN": "ಫಾತಿಮಾ ಮತ್ತು ಅವಳ ಗೆಳತಿ ಕಾಲ್ಪನಿಕ. ಸದ್ದಿನ ದಾರಿಯನ್ನು ಸರಳವಾಗಿ ತೋರಿಸಿದ್ದೇವೆ. ದನಿಗಳು AI ಮಾಡಿದ್ದು. ನಿಮ್ಮ ಮಾತು Sarvam ಗೆ ಹೋಗುತ್ತದೆ.",
    "hi-IN": "फ़ातिमा और उनकी सहेली काल्पनिक हैं। आवाज़ का रास्ता आसान करके दिखाया है। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Fatima and her friend are invented. The sound's path is simplified. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"kn-IN" | "hi-IN", string>> = {
  tomb: { "kn-IN": "ಗೋಲ ಗುಮ್ಮಟವು 1600ರ ದಶಕಗಳಲ್ಲಿ ಬಿಜಾಪುರವನ್ನು ಆಳಿದ ಮೊಹಮ್ಮದ್ ಆದಿಲ್ ಶಾಹನ ಸಮಾಧಿ.", "hi-IN": "गोल गुंबद मोहम्मद आदिल शाह का मक़बरा है, जिसने सत्रहवीं सदी में बीजापुर पर राज किया।" },
  whisper: { "kn-IN": "ಮೊಗಸಾಲೆಯ ಒಂದು ಬದಿಯ ಪಿಸುಮಾತು ಸುಮಾರು 40 ಮೀಟರ್ ದೂರದ ಇನ್ನೊಂದು ಬದಿಯಲ್ಲಿ ಕೇಳಿಸುತ್ತದೆ.", "hi-IN": "गलियारे के एक ओर की फुसफुसाहट क़रीब 40 मीटर दूर, दूसरी ओर सुनाई देती है।" },
  wall: { "kn-IN": "ಸದ್ದು ಗುಮ್ಮಟದ ದುಂಡಾದ ಒಳಗೋಡೆಯ ಉದ್ದಕ್ಕೂ ಸಾಗುತ್ತದೆ.", "hi-IN": "आवाज़ गुंबद की गोल भीतरी दीवार से सटकर चलती है।" },
  gallery: { "kn-IN": "ಪಿಸುಮಾತಿನ ಮೊಗಸಾಲೆಯಲ್ಲಿ ಸದ್ದುಗಳು ಅನೇಕ ಬಾರಿ ಮರುಕಳಿಸುತ್ತವೆ.", "hi-IN": "फुसफुसाहट वाले गलियारे में आवाज़ें कई बार दोहराती हैं।" },
  towers: { "kn-IN": "ಪ್ರತಿ ಮೂಲೆಯಲ್ಲೂ ಏಳು ಅಂತಸ್ತಿನ, ಎಂಟು ಮುಖದ ಗೋಪುರವಿದೆ.", "hi-IN": "हर कोने पर सात मंज़िल की, आठ कोनों वाली मीनार है।" },
};
