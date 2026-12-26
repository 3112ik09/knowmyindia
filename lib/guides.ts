// One guide for each language. They are invented, and the app says so. A new language is new data here and a file in content/.
import type { Language } from "./languages";

export type Guide = {
  /** Used in the address (?lang=hi), in HTML and for the audio folder. */
  tag: string;
  /** The language's own name, in its own script. */
  own: string;
  /** The guide's name in that script, and in English for the model. */
  name: string; latin: string;
  /** So that they speak of themselves the right way in Hindi and other languages. */
  is: "man" | "woman";
  /** bulbul:v4-flash speakers made for this language, from Sarvam's list. `second` is for another person in a story. */
  speaker: string; second: string;
  theme: string;
  /** How to speak to the visitor, for the model. The written lines do the same. */
  manner?: string;
};

export const GUIDES: Partial<Record<Language, Guide>> = {
  "hi-IN": { tag: "hi", own: "हिन्दी", name: "मीरा", latin: "Meera", is: "woman", speaker: "aarti_hi_customer", second: "kabir_hi_conversational", theme: "meera", manner: "Always say तुम to the visitor, never आप, so करो and देखो, not कीजिए or देखिए." },
  "en-IN": { tag: "en", own: "English", name: "Asha", latin: "Asha", is: "woman", speaker: "aparna_en_edtech", second: "sunny_en_social", theme: "asha" },
  "ta-IN": { tag: "ta", own: "தமிழ்", name: "கதிர்", latin: "Kathir", is: "man", speaker: "gokul_ta_narration", second: "vijay_ta_narration", theme: "kathir", manner: "Speak friendly everyday Tamil, not bookish. Always use the polite நீங்க to the visitor, so வாங்க and பாருங்க, never நீ, வா or பார்." },
  "te-IN": { tag: "te", own: "తెలుగు", name: "లక్ష్మి", latin: "Lakshmi", is: "woman", speaker: "kavitha_te_conversation", second: "tarun_te_narration", theme: "lakshmi", manner: "Speak friendly everyday Telugu, not bookish. Always use నువ్వు to the visitor, so చూడు and చెప్పు, never మీరు, చూడండి or చెప్పండి." },
  "kn-IN": { tag: "kn", own: "ಕನ್ನಡ", name: "ಕಿರಣ್", latin: "Kiran", is: "man", speaker: "chetan_kn_conversation", second: "prajwal_kn_narration", theme: "kiran", manner: "Speak friendly everyday Kannada, not bookish. Always use ನೀನು to the visitor, so ಬಾ, ನೋಡು and ಹೇಳು, never ನೀವು, ಬನ್ನಿ, ನೋಡಿ or ಹೇಳಿ." },
  "mr-IN": { tag: "mr", own: "मराठी", name: "मुक्ता", latin: "Mukta", is: "woman", speaker: "ishita_mr_conversational", second: "nilesh_mr_conversation", theme: "mukta", manner: "Speak friendly everyday Marathi, not bookish and not Hindi. Always say तू to the visitor, so ये, बघ and सांग, never तुम्ही, या, बघा or सांगा." },
  "bn-IN": { tag: "bn", own: "বাংলা", name: "অনিক", latin: "Anik", is: "man", speaker: "arnab_bn_conversation", second: "bimal_bn_suspense", theme: "anik", manner: "Speak friendly everyday Bengali, not bookish. Always say তুমি to the visitor, so এসো, দেখো and বলো, never আপনি, আসুন, দেখুন or বলুন." },
  "gu-IN": { tag: "gu", own: "ગુજરાતી", name: "હેતલ", latin: "Hetal", is: "woman", speaker: "pooja_gu_conversational", second: "bhavik_gu_conversation", theme: "hetal", manner: "Speak friendly everyday Gujarati, not bookish. Always say તું to the visitor, so ચાલ, જો and કહે, never તમે, ચાલો, જુઓ or કહો." },
  "ml-IN": { tag: "ml", own: "മലയാളം", name: "അനൂപ്", latin: "Anoop", is: "man", speaker: "midhun_ml_companion", second: "sreejith_ml_customer", theme: "anoop", manner: "Speak friendly everyday Malayalam, not bookish. Use the plain friendly forms വാ, നോക്ക് and പറയ് to the visitor, never നിങ്ങൾ, വരൂ, നോക്കൂ or പറയൂ." },
  "pa-IN": { tag: "pa", own: "ਪੰਜਾਬੀ", name: "ਜੀਤ", latin: "Jeet", is: "man", speaker: "anand_pa_conversation", second: "jaspal_pa_banking", theme: "jeet", manner: "Speak friendly everyday Punjabi, not bookish and not Hindi. Always say ਤੂੰ to the visitor, so ਆ, ਵੇਖ and ਦੱਸ, never ਤੁਸੀਂ, ਆਓ, ਵੇਖੋ or ਦੱਸੋ." },
  "od-IN": { tag: "or", own: "ଓଡ଼ିଆ", name: "ଲିପି", latin: "Lipi", is: "woman", speaker: "rashmita_or_companion", second: "niranjan_or_companion", theme: "lipi", manner: "Speak friendly everyday Odia, not bookish. Always say ତୁମେ to the visitor, so ଆସ, ଦେଖ and କୁହ, never ଆପଣ, ଆସନ୍ତୁ, ଦେଖନ୍ତୁ or କୁହନ୍ତୁ." },
};
