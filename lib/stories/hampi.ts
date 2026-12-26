// Everything said at Hampi that is written in advance. Channamma and this story are invented.
import { plain } from "./choice";
import type { Words } from "./common";
export type HampiLanguage = "kn-IN" | "hi-IN" | "en-IN";
type W = Words<HampiLanguage>;

export const LINES = {
  greet: { "kn-IN": "ಶ್ಶ್. ಈ ಕಲ್ಲುಗಳು ಹಾಡಬಲ್ಲವು. ಕೇಳು.", "hi-IN": "श्श्श। ये पत्थर गा सकते हैं। सुनो।", "en-IN": "Shh. These stones can sing. Listen." },
  job: { "kn-IN": "ಈಗ ನಿನ್ನ ಸರದಿ. ಅದೇ ಮೂರು ಸ್ವರಗಳನ್ನು ನುಡಿಸು.", "hi-IN": "अब तुम्हारी बारी। यही तीन सुर बजाओ।", "en-IN": "Now you. Play the same three notes." },
  wrong: { "kn-IN": "ಒಳ್ಳೆಯ ಸ್ವರ, ಆದರೆ ಇದು ನನ್ನ ಹಾಡಲ್ಲ! ಮತ್ತೆ ಕೇಳು.", "hi-IN": "सुर अच्छा है, पर मेरा गाना नहीं! फिर से सुनो।", "en-IN": "Nice note, but not my song! Listen again." },
  cheer: { "kn-IN": "ವಾಹ್! ಕಲ್ಲಿನ ನರ್ತಕಿಯರಿಗೂ ಇಷ್ಟವಾಯ್ತು.", "hi-IN": "वाह! पत्थर की नर्तकियों को भी अच्छा लगा।", "en-IN": "Wah! Even the stone dancers liked it." },
  why: { "kn-IN": "ಈ ಕಂಬಗಳು ಗಟ್ಟಿ ಕಲ್ಲು. ಹಾಗಾದರೆ ಬೇರೆ ಬೇರೆ ಸ್ವರ ಹೇಗೆ ಬರುತ್ತೆ?", "hi-IN": "ये खंभे ठोस पत्थर के हैं। फिर अलग-अलग सुर कैसे निकलते हैं?", "en-IN": "These columns are solid stone. So how do they make different notes?" },
  hint: { "kn-IN": "ಸರಿಯಾಗಿ ನೋಡು. ಎಲ್ಲವೂ ಒಂದೇ ದಪ್ಪ ಇದೆಯಾ?", "hi-IN": "ध्यान से देखो। क्या सबकी मोटाई एक जैसी है?", "en-IN": "Look at them. Are they all the same thickness?" },
  yes: { "kn-IN": "ಹೌದು! ಪ್ರತಿ ಕಂಬವೂ ತನ್ನದೇ ರೀತಿಯಲ್ಲಿ ನಡುಗುತ್ತೆ, ಅದಕ್ಕೇ ಪ್ರತಿಯೊಂದಕ್ಕೂ ಬೇರೆ ಸ್ವರ.", "hi-IN": "हाँ! हर खंभा अपने ढंग से काँपता है, इसलिए हर एक का सुर अलग है।", "en-IN": "Yes! Each one shakes in its own way, so each has its own note." },
  bye: { "kn-IN": "ನಿಜವಾದ ದೇವಸ್ಥಾನದಲ್ಲಿ ಬರೀ ನೋಡು. ಕಂಬಗಳನ್ನು ತಟ್ಟಬೇಡ.", "hi-IN": "असली मंदिर में बस देखना। खंभों को मत बजाना।", "en-IN": "At the real temple, only look. Please do not tap the pillars." },
} satisfies Record<string, W>;
export type HampiLine = keyof typeof LINES;

export const UI = {
  title: { "kn-IN": "ಹಾಡುವ ಕಲ್ಲುಗಳು", "hi-IN": "गाने वाले पत्थर", "en-IN": "The stones that sing" },
  where: { "kn-IN": "ವಿಠ್ಠಲ ದೇವಸ್ಥಾನ, ಹಂಪಿ", "hi-IN": "विट्ठल मंदिर, हम्पी", "en-IN": "Vitthala Temple, Hampi" },
  guide: { "kn-IN": "ಚನ್ನಮ್ಮ, ದೇವಸ್ಥಾನದ ಸಂಗೀತಗಾರ್ತಿ", "hi-IN": "चन्नम्मा, मंदिर की संगीतकार", "en-IN": "Channamma, musician at the temple" },
  begin: { "kn-IN": "ಕಲ್ಲಿನ ಕಂಬಗಳನ್ನು ನುಡಿಸು", "hi-IN": "पत्थर के खंभे बजाओ", "en-IN": "Play the stone pillars" },
  hearing: { "kn-IN": "ಸ್ವರಗಳನ್ನು ಕೇಳು...", "hi-IN": "सुर सुनो...", "en-IN": "Listen to the notes..." },
  playing: { "kn-IN": "ಇದು ನಿನ್ನ ಹಾಡು!", "hi-IN": "यह तुम्हारी धुन है!", "en-IN": "That is your tune!" },
  repeat: { "kn-IN": "ಮತ್ತೆ ಕೇಳಿಸು", "hi-IN": "फिर से सुनाओ", "en-IN": "Play it again" },
  column: { "kn-IN": "ಕಂಬ", "hi-IN": "खंभा", "en-IN": "Column" },
  thinking: { "kn-IN": "ಚನ್ನಮ್ಮ ಯೋಚಿಸುತ್ತಿದ್ದಾಳೆ...", "hi-IN": "चन्नम्मा सोच रही है...", "en-IN": "Channamma is thinking..." },
  type: { "kn-IN": "ಚನ್ನಮ್ಮಳಿಗೆ ಹೇಳು...", "hi-IN": "चन्नम्मा से कहो...", "en-IN": "Tell Channamma..." },
  yes: { "kn-IN": "ಪ್ರತಿಯೊಂದೂ ಬೇರೆ ರೀತಿ ನಡುಗುತ್ತೆ", "hi-IN": "हर एक अलग ढंग से काँपता है", "en-IN": "Each one shakes in its own way" },
  hollow: { "kn-IN": "ಅವು ಒಳಗೆ ಟೊಳ್ಳು", "hi-IN": "ये अंदर से खोखले हैं", "en-IN": "They are hollow inside" },
  bell: { "kn-IN": "ಒಳಗೆ ಗಂಟೆ ಇದೆ", "hi-IN": "अंदर घंटी है", "en-IN": "There is a bell inside" },
  stamp: { "kn-IN": "ಕಲ್ಲು ಹಾಡಿತು", "hi-IN": "पत्थर गा उठे", "en-IN": "You made stone sing" },
  invented: {
    "kn-IN": "ಚನ್ನಮ್ಮ ಮತ್ತು ಈ ಕಥೆ ಕಾಲ್ಪನಿಕ. ಸ್ವರಗಳನ್ನು ಈ ಆಟಕ್ಕಾಗಿ ಮಾಡಲಾಗಿದೆ, ಅವು ರೆಕಾರ್ಡಿಂಗ್ ಅಲ್ಲ. ದನಿಗಳು AI ಮಾಡಿದ್ದು. ನಿಮ್ಮ ಮಾತು Sarvam ಗೆ ಹೋಗುತ್ತದೆ.",
    "hi-IN": "चन्नम्मा और यह कहानी काल्पनिक हैं। सुर इस खेल के लिए बनाए गए हैं, रिकॉर्डिंग नहीं हैं। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Channamma and this story are invented. The notes were made for this game and are not recordings. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"kn-IN" | "hi-IN", string>> = {
  notes: { "kn-IN": "ದೇವಸ್ಥಾನದ ಕೆಲವು ಕಂಬಗಳಲ್ಲಿರುವ ಸಣ್ಣ ಕಂಬಗಳನ್ನು ಬೆರಳಿನಿಂದ ತಟ್ಟಿದರೆ ಸಂಗೀತದ ಸ್ವರಗಳು ಕೇಳಿಸುತ್ತವೆ.", "hi-IN": "मंदिर के कुछ स्तंभों के पतले खंभों को उँगली से ठोकने पर संगीत के सुर निकलते हैं।" },
  solid: { "kn-IN": "ವಿಜ್ಞಾನಿಗಳು ಪರೀಕ್ಷಿಸಿ, ಈ ಕಂಬಗಳು ಗಟ್ಟಿ ಗ್ರಾನೈಟ್ ಎಂದು ಕಂಡುಕೊಂಡರು.", "hi-IN": "वैज्ञानिकों ने जाँच में पाया कि ये खंभे ठोस ग्रेनाइट के हैं।" },
  age: { "kn-IN": "ಈ ದೇವಸ್ಥಾನ ಸುಮಾರು 500 ವರ್ಷ ಹಳೆಯದು.", "hi-IN": "यह मंदिर लगभग 500 साल पुराना है।" },
};

// ---- The notes ----
/** The five columns, thin to thick. General physics: with the same stone, shape and length, a thicker column shakes faster, so its note is higher.
 *  These are not measurements of the real columns.
 *  The note goes up in step with the thickness. */
export const COLUMNS = [262, 294, 330, 392, 440];
/** The tune, as places in COLUMNS. */
export const TUNE: readonly number[] = [1, 3, 0];

const NUMBERS = ["1 one एक ek ಒಂದು ondu १ ೧", "2 two to too दो do ಎರಡು eradu २ ೨", "3 three तीन teen ಮೂರು mooru muru ३ ೩", "4 four for चार char chaar ನಾಲ್ಕು nalku naalku ४ ೪", "5 five पाँच paanch panch ಐದು aidu ५ ೫"].map((n) => new Set(plain(n).split(" ")));
const BETWEEN = new Set(plain("and then और फिर aur phir ಮತ್ತು ಆಮೇಲೆ number column नंबर खंभा ಕಂಬ").split(" "));
/** "Two, four, one" plays those columns. Null when they are saying anything else. */
export function readNotes(words: string): number[] | null {
  const digits = plain(words).replace(/(\d)/g, " $1 ").match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];
  const said = digits.filter((w) => !BETWEEN.has(w)).map((w) => NUMBERS.findIndex((n) => n.has(w)));
  return said.length && said.length <= 5 && said.every((n) => n >= 0) ? said : null;
}
