// Everything said at Hawa Mahal that is written in advance. Gulab, the queen and this story are invented.
import { chosen, list, wordsIn } from "./choice";
import type { Words } from "./common";
export type HawaLanguage = "hi-IN" | "en-IN";
type W = Words<HawaLanguage>;

export const LINES = {
  greet: { "hi-IN": "उफ़, यह गर्मी! और रानी साहिबा को बाज़ार देखना है।", "en-IN": "Uff, this heat! And the queen wants to see the market." },
  job: { "hi-IN": "कमरा ठंडा करो, पर बाहर से कोई हमें देख न पाए।", "en-IN": "Cool the room, but nobody outside must see us." },
  seen: { "hi-IN": "हवा तो आई! पर अब पूरा बाज़ार हमें देख रहा है।", "en-IN": "Nice air! But now the whole market is staring at us." },
  cool: { "hi-IN": "हवा महसूस हुई? और हमें कोई देख भी नहीं सकता।", "en-IN": "Feel that breeze? And nobody can see us." },
  why: { "hi-IN": "तो सैकड़ों छोटी खिड़कियाँ क्यों, कुछ बड़ी क्यों नहीं?", "en-IN": "So why hundreds of small windows, and not a few big ones?" },
  hint: { "hi-IN": "हमें दो चीज़ें चाहिए थीं: ठंडी हवा, और एक और।", "en-IN": "We needed two things: cool air, and one more." },
  yes: { "hi-IN": "बिल्कुल! हवा अंदर आए, पर नज़रें बाहर रहें।", "en-IN": "Exactly! Air comes in, and eyes stay out." },
} satisfies Record<string, W>;
export type HawaLine = keyof typeof LINES;

export const UI = {
  title: { "hi-IN": "हवा का महल", "en-IN": "The palace of winds" },
  where: { "hi-IN": "हवा महल, जयपुर", "en-IN": "Hawa Mahal, Jaipur" },
  guide: { "hi-IN": "गुलाब, महल की सहायिका", "en-IN": "Gulab, helper in the palace" },
  begin: { "hi-IN": "खिड़कियाँ खोलो", "en-IN": "Open the windows" },
  small: { "hi-IN": "छोटी खिड़कियाँ खोलो", "en-IN": "Open small windows" },
  big: { "hi-IN": "बड़ी खिड़की खोलो", "en-IN": "Open the big window" },
  shut: { "hi-IN": "बंद करो!", "en-IN": "Close it!" },
  thinking: { "hi-IN": "गुलाब सोच रही है...", "en-IN": "Gulab is thinking..." },
  type: { "hi-IN": "गुलाब से कहो...", "en-IN": "Tell Gulab..." },
  yes: { "hi-IN": "हवा आती है, और हम छिपे रहते हैं", "en-IN": "Air comes in, and we stay hidden" },
  pretty: { "hi-IN": "छोटी खिड़कियाँ सुंदर लगती हैं", "en-IN": "Small ones look pretty" },
  dust: { "hi-IN": "धूल कम आती है", "en-IN": "Less dust comes in" },
  stamp: { "hi-IN": "तुमने हवा बुलाई", "en-IN": "You let the wind in" },
  invented: {
    "hi-IN": "गुलाब, रानी और यह कहानी काल्पनिक हैं। खिड़कियाँ आसान करके दिखाई हैं। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Gulab, the queen and this story are invented. The windows are simplified. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"hi-IN", string>> = {
  built: { "hi-IN": "महाराजा सवाई प्रताप सिंह ने 1799 में हवा महल बनवाया। इसे लाल चंद उस्ताद ने डिज़ाइन किया।" },
  windows: { "hi-IN": "इसकी सैकड़ों खिड़कियाँ गर्मी में महल को हवादार और ठंडा रखने में मदद करती हैं।" },
  unseen: { "hi-IN": "राजघराने की महिलाएँ इन खिड़कियों से बाज़ार की सड़क देख सकती थीं, और उन्हें कोई नहीं देख पाता था।" },
};

/** Small windows in the picture, and how many must be open before the room is cool. */
export const WINDOWS = 12, ENOUGH = 9;

const SMALL = list("small smaller smallest little tiny छोटी छोटे छोटा chhoti choti chhote chote लहान छोट्या చిన్న ಸಣ್ಣ ಚಿಕ್ಕ ଛୋଟ ছোট નાની ਛੋਟੀ சின்ன சிறிய ചെറിയ");
const BIG = list("big bigger biggest large huge बड़ी बड़े बड़ा badi bade bari मोठी मोठ्या मोठे పెద్ద ದೊಡ್ಡ ବଡ଼ বড় મોટી ਵੱਡੀ பெரிய വലിയ");
/** "Open the small ones", in any of these languages. Null when they are saying something else. */
export const readWindow = (words: string) => chosen(wordsIn(words), { small: SMALL, big: BIG })?.way ?? null;
