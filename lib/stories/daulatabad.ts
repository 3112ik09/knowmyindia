// Everything said at Daulatabad that is written in advance. Tukaram and the route through the passage are invented.
import type { Words } from "./common";
export type DaulatabadLanguage = "mr-IN" | "hi-IN" | "en-IN";
type W = Words<DaulatabadLanguage>;

export const LINES = {
  greet: { "mr-IN": "सांभाळून! इथे फक्त माझ्या दिव्याचाच उजेड आहे. माझ्या जवळच राहा.", "hi-IN": "संभलकर! यहाँ बस मेरे दीये की रोशनी है। मेरे पास रहना।", "en-IN": "Careful! My lamp is the only light here. Stay close to me." },
  job: { "mr-IN": "आपल्याला दुसऱ्या टोकाला पोहोचायचंय. सांग, डावीकडे की उजवीकडे?", "hi-IN": "हमें दूसरे सिरे तक पहुँचना है। बताओ, बाएँ या दाएँ?", "en-IN": "Get to the other end. Tell me: left or right?" },
  clue1: { "mr-IN": "माझ्या उजव्या हाताला थंड हवा लागतेय.", "hi-IN": "मेरे दाएँ हाथ पर ठंडी हवा लग रही है।", "en-IN": "I feel cool air on my right hand." },
  clue2: { "mr-IN": "ऐक. वटवाघुळं उजवीकडे आहेत.", "hi-IN": "सुनो। चमगादड़ दाईं तरफ़ हैं।", "en-IN": "Listen. The bats are on the right." },
  clue3: { "mr-IN": "डावीकडच्या पायऱ्या खूप लोकांच्या चालण्याने झिजल्या आहेत.", "hi-IN": "बाईं तरफ़ की सीढ़ियाँ बहुत लोगों के चलने से घिसी हुई हैं।", "en-IN": "The steps on the left are worn by many feet." },
  clue4: { "mr-IN": "उजवीकडे मला थोडासा उजेड दिसतोय.", "hi-IN": "दाईं तरफ़ थोड़ी सी रोशनी दिख रही है।", "en-IN": "On the right I see a tiny bit of light." },
  wall: { "mr-IN": "भिंत! शत्रूलाही हेच सापडलं असतं. मागे ये.", "hi-IN": "दीवार! दुश्मन के साथ भी यही होता। वापस आओ।", "en-IN": "A wall! Just what an enemy would find. Come back." },
  light: { "mr-IN": "उजेड! तुला रस्ता सापडला.", "hi-IN": "उजाला! तुमने रास्ता ढूँढ लिया।", "en-IN": "Daylight! You made it through." },
  why: { "mr-IN": "सांग, किल्ल्यात असा रस्ता कशासाठी हवा असेल?", "hi-IN": "बताओ, किले में ऐसा रास्ता क्यों बनाया होगा?", "en-IN": "Tell me, why would a fort want a passage like this?" },
  hint: { "mr-IN": "इथे वाटाड्याशिवाय येणाऱ्या शत्रूचा विचार कर.", "hi-IN": "सोचो, कोई दुश्मन बिना गाइड के यहाँ आए तो?", "en-IN": "Think of an enemy who comes here without a guide." },
  yes: { "mr-IN": "हो! इथे रस्ता माहीत नसणं हाच सापळा होता.", "hi-IN": "हाँ! रास्ता न जानना ही यहाँ का जाल था।", "en-IN": "Yes! Here, not knowing the way was the trap." },
} satisfies Record<string, W>;
export type DaulatabadLine = keyof typeof LINES;

export const UI = {
  title: { "mr-IN": "अंधारातला रस्ता", "hi-IN": "अँधेरे में रास्ता", "en-IN": "The way in the dark" },
  where: { "mr-IN": "दौलताबाद किल्ला, महाराष्ट्र", "hi-IN": "दौलताबाद क़िला, महाराष्ट्र", "en-IN": "Daulatabad Fort, Maharashtra" },
  guide: { "mr-IN": "तुकाराम, अंधाऱ्या वाटेचा पहारेकरी", "hi-IN": "तुकाराम, अँधेरे रास्ते का पहरेदार", "en-IN": "Tukaram, guard of the dark passage" },
  begin: { "mr-IN": "अंधारात रस्ता शोध", "hi-IN": "अँधेरे में रास्ता ढूँढो", "en-IN": "Find your way in the dark" },
  start: { "mr-IN": "चल, जाऊया", "hi-IN": "चलो", "en-IN": "Let's go" },
  back: { "mr-IN": "मागे चल", "hi-IN": "वापस चलो", "en-IN": "Go back" },
  left: { "mr-IN": "डावीकडे", "hi-IN": "बाएँ", "en-IN": "Left" },
  right: { "mr-IN": "उजवीकडे", "hi-IN": "दाएँ", "en-IN": "Right" },
  repeat: { "mr-IN": "पुन्हा सांग", "hi-IN": "फिर से बताओ", "en-IN": "Say the clue again" },
  mic: { "mr-IN": "बोलून सांग", "hi-IN": "बोलकर बताओ", "en-IN": "Say left or right" },
  thinking: { "mr-IN": "तुकाराम विचार करतोय...", "hi-IN": "तुकाराम सोच रहा है...", "en-IN": "Tukaram is thinking..." },
  type: { "mr-IN": "तुकारामला सांग...", "hi-IN": "तुकाराम से कहो...", "en-IN": "Tell Tukaram..." },
  yes: { "mr-IN": "यामुळे शत्रू गोंधळतो", "hi-IN": "इससे दुश्मन उलझ जाता है", "en-IN": "It confuses the enemy" },
  short: { "mr-IN": "हा जवळचा रस्ता आहे", "hi-IN": "यह छोटा रास्ता है", "en-IN": "It is a short cut" },
  cool: { "mr-IN": "आत थंड राहतं", "hi-IN": "अंदर ठंडक रहती है", "en-IN": "It stays cool inside" },
  stamp: { "mr-IN": "तुला रस्ता सापडला", "hi-IN": "तुमने रास्ता ढूँढा", "en-IN": "You found the way" },
  invented: {
    "mr-IN": "तुकाराम, गोष्ट आणि या खेळातला रस्ता काल्पनिक आहे. आवाज AI चे आहेत. तुमचं बोलणं Sarvam कडे पाठवलं जातं.",
    "hi-IN": "तुकाराम, कहानी और इस खेल का रास्ता काल्पनिक हैं। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Tukaram, the story and the route in this game are invented. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"mr-IN" | "hi-IN", string>> = {
  passage: { "mr-IN": "अंधेरी नावाची ही अंधारी वाट हल्लेखोरांना गोंधळात टाकण्यासाठी आणि अडकवण्यासाठी बनवली होती.", "hi-IN": "अंधेरी नाम का यह अँधेरा रास्ता हमलावरों को उलझाने और फँसाने के लिए बनाया गया था।" },
  turns: { "mr-IN": "ही वाट अंधारी आहे आणि तिला खूप वळणं आहेत.", "hi-IN": "यह रास्ता अँधेरा है और इसमें बहुत मोड़ हैं।" },
  names: { "mr-IN": "हा किल्ला पूर्वी देवगिरी म्हणून ओळखला जायचा.", "hi-IN": "यह क़िला कभी देवगिरी के नाम से जाना जाता था।" },
};

// ---- The way through ----
export type Way = "left" | "right";
/** The right way at each of the four turns. It matches the clues above. */
export const ROUTE: readonly Way[] = ["right", "left", "left", "right"];

/** Drops the marks that people and speech recognition write in different ways. */
const plain = (s: string) => s.normalize("NFD").toLowerCase().replace(/[\u200c\u200d\u0901\u0902\u093c]/g, "").replace(/’/g, "'").normalize("NFC");
const list = (words: string) => new Set(plain(words).split(" "));
// Whole words, in the app's languages first, then in others that Saaras can hear.
const LEFT = list("left lefts leftward बाएँ बाये बायें बायीं बाईं बाई बायाँ बाया लेफ्ट लेफ़्ट baen baaen baye baayen bayen bayi baayi bayan baayan "
  + "डावी डावीकडे डाव्या डावा डावे डावं डावीकडेच davi davikade dave davya ఎడమ ఎడమా ఎడమవైపు ఎడమకు ఎడమపక్క లెఫ్ట్ edama ಎಡ ಎಡಕ್ಕೆ ಎಡಗಡೆ ಎಡಗಡೆಗೆ ಲೆಫ್ಟ್ edakke edagade ବାମ ବାଁ ବାମକୁ ବାଆଁ bama "
  + "বাম বামে বাঁ বাঁয়ে বাঁদিকে বামদিকে লেফট ડાબી ડાબે ડાબું ડાબા ਖੱਬੇ ਖੱਬੀ ਖੱਬਾ இடது இடதுபுறம் இடப்பக்கம் ഇടത് ഇടത്തോട്ട് ഇടതു ഇടത്തേക്ക് بائیں بایاں");
const RIGHT = list("right rights rightward दाएँ दाये दायें दायीं दाईं दाई दायाँ दाया दाहिने दाहिनी दाहिना राइट daen daaen daye daayen dayen dayi daayi dayan daayan dahine dahina "
  + "उजवी उजवीकडे उजव्या उजवा उजवे उजवं उजवीकडेच ujvi ujavi ujvikade ujavikade ujavya కుడి కుడీ కుడివైపు కుడికి కుడిపక్క రైట్ kudi ಬಲ ಬಲಕ್ಕೆ ಬಲಗಡೆ ಬಲಗಡೆಗೆ ರೈಟ್ balakke balagade ଡାହାଣ ଡାହାଣକୁ dahana "
  + "ডান ডানে ডানদিকে রাইট જમણી જમણે જમણું જમણા ਸੱਜੇ ਸੱਜੀ ਸੱਜਾ வலது வலதுபுறம் வலப்பக்கம் വലത് വലത്തോട്ട് വലതു വലത്തേക്ക് دائیں دایاں");
/** A question is not a choice. It goes to Tukaram. */
const ASKS = list("what what's why who who's how where when which क्या क्यों कौन कैसे कहाँ कब किधर kya kyon kyun kaun kaise kidhar "
  + "का काय कोण कसं कसे कुठे कधी kay kuthe ఏమి ఎందుకు ఎవరు ఎక్కడ ಏನು ಯಾಕೆ ಯಾರು ಎಲ್ಲಿ କଣ କାହିଁକି କିଏ କେଉଁଠି");
/** "Not" comes before the word in English and after it in Indian languages. */
const NOT_NEXT = list("not don't dont never"), NOT_LAST = list("नहीं मत nahi nahin mat नाही नको नकोस nako కాదు వద్దు ಅಲ್ಲ ಬೇಡ ନୁହେଁ ନାହିଁ");
const CLUE = list("bat bats air wind steps light चमगादड़ हवा सीढ़ियाँ रोशनी वटवाघुळ वटवाघुळं पायऱ्या उजेड");
const GO = list("go so take towards let's चलो चलें जाओ chalo jao चल चला जाऊ जाऊया jauya");

/** Finds "left" or "right" in the visitor's words, in any of these languages, or null when they are saying something else.
 *  When both are said, as in "bats on the right, so left", the last one is the choice. */
export function readTurn(words: string): Way | null {
  const text = (plain(words).match(/[\p{L}\p{M}']+/gu) ?? []).join(" ")
    // In Hindi the "straight hand" is the right and the "turned hand" is the left. "सीधे" alone means straight on.
    .replace(/(सीधे|sidhe|seedhe) (हाथ|haath?)/g, "right").replace(/(उल्टे|उलटे|ulte) (हाथ|haath?)/g, "left")
    // "Right" can also mean "correct" or "just".
    .replace(/\b(all|that's|that is|you're|you are|you were|am i|is that) right\b/g, "").replace(/\bright (now|here|there|away|behind)\b/g, "");
  const all = text.split(" ").filter(Boolean);
  if (all.length > 16 || all.some((w) => ASKS.has(w))) return null;
  const at = all.map((w): Way | null => LEFT.has(w) ? "left" : RIGHT.has(w) ? "right" : null), no = new Set<Way>();
  all.forEach((w, i) => {
    const near = NOT_NEXT.has(w) ? at.slice(i + 1, i + 5) : NOT_LAST.has(w) ? at.slice(Math.max(0, i - 2), i).reverse() : [];
    const way = near.find((x) => x); if (way) no.add(way);
  });
  const said = at.filter((x): x is Way => !!x && !no.has(x));
  // "Left or right?" asks. It does not choose.
  if (!said.length || (new Set(said).size === 2 && all.some((w) => ["or", "या", "की", "ya"].includes(w)))) return null;
  // "The bats are on the right" only talks about the clue.
  if (said.length === 1 && at.filter(Boolean).length === 1 && all.some((w) => CLUE.has(w)) && !all.some((w) => GO.has(w))) return null;
  return said[said.length - 1];
}

/** "Which way?" gets the clue again at once. */
export const asksWay = (words: string) => /which (way|side)|where (do|should|to|now)|left or right|give me a (clue|hint)|help me|किधर|किस (तरफ|ओर)|कहा जा|बाए या दाए|kidhar|कुठे जा|कोणत्या (बाजू|दिश)|कुठल्या बाजू|डावीकडे की उजवीकडे/.test(plain(words));
