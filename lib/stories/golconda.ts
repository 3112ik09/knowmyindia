// Everything said at Golconda that is written in advance. The messenger and his news are invented.
import type { Language } from "../languages";

export type GolcondaLanguage = Extract<Language, "te-IN" | "hi-IN" | "en-IN">;
type Words = Record<GolcondaLanguage, string>;

/** The second voice. It must never be the same speaker as Bashir. */
export const MESSENGER: Record<GolcondaLanguage, string> = {
  "te-IN": "raviteja_te_narration", "hi-IN": "kabir_hi_conversational", "en-IN": "sunny_en_social",
};

export const LINES = {
  messenger: {
    "te-IN": "బషీర్! గుర్రాల మీద సైనికులు వస్తున్నారు! పైన ఉన్న మనవాళ్లని హెచ్చరించు!",
    "hi-IN": "बशीर! घुड़सवार आ रहे हैं! ऊपर वालों को ख़बरदार करो!",
    "en-IN": "Bashir! Riders are coming! Warn the men at the top!",
  },
  road: {
    "te-IN": "పైదాకా నా కేక వినపడదు, చాలా దూరం. రా, నాతో పాటు గట్టిగా చప్పట్లు కొట్టు!",
    "hi-IN": "ऊपर तक मेरी आवाज़ नहीं पहुँचेगी, बहुत दूर है। आओ, मेरे साथ ज़ोर से ताली बजाओ!",
    "en-IN": "It is too far, they won't hear me shout. Come, clap with me. Loudly!",
  },
  fail: {
    "te-IN": "అయ్యో! ఇక్కడ చప్పుడు చెదిరిపోయింది. పైన ఎవరూ కదల్లేదు. ఆ గుమ్మటం కింద ప్రయత్నిద్దామా?",
    "hi-IN": "अरे! यहाँ आवाज़ बिखर गई। ऊपर कोई नहीं हिला। चलो, उस गुंबद के नीचे कोशिश करें?",
    "en-IN": "Oh no! Out here the sound scattered. Nobody up there moved. Shall we try under that dome?",
  },
  dome: {
    "te-IN": "ఇదే గుమ్మటం. ఇప్పుడు మళ్లీ చప్పట్లు కొట్టు!",
    "hi-IN": "यह रहा गुंबद। अब फिर से ताली बजाओ!",
    "en-IN": "Here is the dome. Now clap again!",
  },
  why: {
    "te-IN": "దీపం వెలిగింది! వాళ్లకి వినపడింది! నువ్వే చెప్పు, రోడ్డు మీద కాకుండా గుమ్మటం కిందే ఎందుకు పని చేసింది?",
    "hi-IN": "दीया जल गया! उन्होंने सुन लिया! अब तुम बताओ, सड़क पर नहीं, गुंबद के नीचे ही क्यों काम किया?",
    "en-IN": "The lamp is lit! They heard us! Now you tell me: why under the dome, and not on the road?",
  },
  yes: {
    "te-IN": "అదే! రాతి కట్టడానికి తగిలి చప్పుడు తిరిగి వస్తుంది. రోడ్డు మీద అయితే ఊరికే చెదిరిపోతుంది. శభాష్!",
    "hi-IN": "बिल्कुल! पत्थर की इमारत से टकराकर आवाज़ लौटती है। सड़क पर तो वह बस बिखर जाती है। शाबाश!",
    "en-IN": "Yes! The stone building reflects the sound. Out on the road it just spreads out and fades. Well done!",
  },
  louder: {
    "te-IN": "అవే చేతులు, అవే చప్పట్లు. గుర్తు చేసుకో, గుమ్మటం దగ్గర మన చుట్టూ ఏముంది? రోడ్డు మీద లేనిది?",
    "hi-IN": "वही हाथ, वही ताली। याद करो, गुंबद के पास हमारे चारों तरफ़ क्या था, जो सड़क पर नहीं था?",
    "en-IN": "Same hands, same clap. Think back: what was all around us at the dome, but not on the road?",
  },
  wind: {
    "te-IN": "ఈ రోజు గాలే లేదు. గుర్తు చేసుకో, గుమ్మటం దగ్గర మన చుట్టూ ఏముంది? రోడ్డు మీద లేనిది?",
    "hi-IN": "आज तो हवा ही नहीं है। याद करो, गुंबद के पास हमारे चारों तरफ़ क्या था, जो सड़क पर नहीं था?",
    "en-IN": "There is no wind today. Think back: what was all around us at the dome, but not on the road?",
  },
} satisfies Record<string, Words>;
export type LineId = keyof typeof LINES;
export const LINE_IDS = Object.keys(LINES) as LineId[];

/** Words on the screen that are not spoken. */
export const UI = {
  title: { "te-IN": "వినే కోట", "hi-IN": "सुनने वाला क़िला", "en-IN": "The fort that hears" },
  where: { "te-IN": "గోల్కొండ, హైదరాబాద్, సుమారు 1590", "hi-IN": "गोलकोंडा, हैदराबाद, लगभग 1590", "en-IN": "Golconda, Hyderabad, around 1590" },
  bashir: { "te-IN": "బషీర్, గుమ్మం కాపలాదారు", "hi-IN": "बशीर, दरवाज़े का पहरेदार", "en-IN": "Bashir, guard at the gate" },
  runner: { "te-IN": "వార్తాహరుడు", "hi-IN": "हरकारा", "en-IN": "Messenger" },
  begin: { "te-IN": "చప్పట్లు కొట్టి కోటని హెచ్చరించు", "hi-IN": "ताली बजाकर क़िले को ख़बरदार करो", "en-IN": "Clap to warn the fort" },
  clap: { "te-IN": "చప్పట్లు కొట్టు!", "hi-IN": "ताली बजाओ!", "en-IN": "Clap!" },
  goDome: { "te-IN": "గుమ్మటం కిందకి వెళ్దాం", "hi-IN": "गुंबद के नीचे चलो", "en-IN": "Go under the dome" },
  climbing: { "te-IN": "విను... చప్పుడు కొండ ఎక్కుతోంది.", "hi-IN": "सुनो... आवाज़ पहाड़ी चढ़ रही है।", "en-IN": "Listen... it is climbing the hill." },
  scatter: { "te-IN": "చప్పుడు అన్ని వైపులా పోతోంది...", "hi-IN": "आवाज़ हर तरफ़ जा रही है...", "en-IN": "The sound goes every way..." },
  mic: { "te-IN": "మైక్ ఆన్ చేయి", "hi-IN": "माइक चालू करो", "en-IN": "Turn on the mic" },
  micClap: { "te-IN": "నిజంగా చప్పట్లు కొట్టు", "hi-IN": "सच में ताली बजाओ", "en-IN": "Clap for real" },
  micOn: { "te-IN": "వింటున్నాను", "hi-IN": "सुन रहा हूँ", "en-IN": "Listening" },
  micNo: { "te-IN": "మైక్ లేదు. ఫర్వాలేదు, నొక్కు లేదా టైప్ చేయి.", "hi-IN": "माइक नहीं मिला। कोई बात नहीं, दबाओ या लिखो।", "en-IN": "No microphone. That's fine: tap or type." },
  speak: { "te-IN": "మాట్లాడు", "hi-IN": "बोलो", "en-IN": "Speak" },
  stopSpeak: { "te-IN": "అయిపోయింది", "hi-IN": "बोल लिया", "en-IN": "Done" },
  hearing: { "te-IN": "వింటున్నాను...", "hi-IN": "सुन रहा हूँ...", "en-IN": "I am listening..." },
  thinking: { "te-IN": "బషీర్ ఆలోచిస్తున్నాడు...", "hi-IN": "बशीर सोच रहा है...", "en-IN": "Bashir is thinking..." },
  type: { "te-IN": "బషీర్‌తో చెప్పు...", "hi-IN": "बशीर से कहो...", "en-IN": "Tell Bashir..." },
  send: { "te-IN": "చెప్పు", "hi-IN": "कहो", "en-IN": "Say it" },
  noHear: { "te-IN": "నాకు వినపడలేదు. మళ్లీ చెప్పు, లేదా కింద నొక్కు.", "hi-IN": "सुनाई नहीं दिया। फिर बोलो, या नीचे दबाओ।", "en-IN": "I did not hear that. Say it again, or tap below." },
  broken: { "te-IN": "ఇప్పుడు జవాబు రాలేదు. మళ్లీ ప్రయత్నించు, లేదా నొక్కు.", "hi-IN": "अभी जवाब नहीं आया। फिर कोशिश करो, या दबाओ।", "en-IN": "No answer just now. Try again, or tap." },
  soundOn: { "te-IN": "శబ్దం ఆన్", "hi-IN": "आवाज़ चालू", "en-IN": "Sound on" },
  soundOff: { "te-IN": "శబ్దం ఆఫ్", "hi-IN": "आवाज़ बंद", "en-IN": "Sound off" },
  dome: { "te-IN": "చప్పుడు రాయికి తగిలి తిరిగొచ్చింది", "hi-IN": "आवाज़ पत्थर से टकराकर लौटी", "en-IN": "The sound bounced off the stone" },
  louder: { "te-IN": "ఇక్కడ గట్టిగా కొట్టాం", "hi-IN": "यहाँ ताली ज़ोर से बजी", "en-IN": "We clapped louder here" },
  wind: { "te-IN": "గాలి తీసుకెళ్లింది", "hi-IN": "हवा ले गई", "en-IN": "The wind carried it" },
  finish: { "te-IN": "ముద్ర తీసుకో", "hi-IN": "मुहर लो", "en-IN": "Get your stamp" },
  again: { "te-IN": "మళ్లీ ఆడు", "hi-IN": "फिर से खेलो", "en-IN": "Play again" },
  stamp: { "te-IN": "కోట విన్నది", "hi-IN": "क़िले ने सुना", "en-IN": "The fort heard you" },
  source: { "te-IN": "ఆధారం", "hi-IN": "स्रोत", "en-IN": "Source" },
  invented: {
    "te-IN": "బషీర్, మిగతా మనుషులు, కథ, దాని కాలం, దీపం కల్పితం. చప్పుడు దారి, సమయం సులువుగా చూపించాం. గొంతులు AI చేసినవి. మీ మాటలు Sarvam కి వెళ్తాయి.",
    "hi-IN": "बशीर, बाक़ी लोग, कहानी, उसका समय और दीया काल्पनिक हैं। आवाज़ का रास्ता और समय आसान करके दिखाया है। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Bashir, the other people, the story, its date and the lamp are invented. The sound's path and time are simplified. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, Words>;

/** The facts in lib/places.ts, in the visitor's language. English comes from there. The keys are the fact ids. */
export const FACTS: Record<string, Record<"te-IN" | "hi-IN", string>> = {
  clap: {
    "te-IN": "బయటి గుమ్మం దగ్గర గుమ్మటం వద్ద కొట్టిన చప్పట్లు దాదాపు కిలోమీటరు దూరంలో, కొండ మీది మండపంలో వినిపిస్తాయి.",
    "hi-IN": "बाहरी दरवाज़े के गुंबद के पास बजाई ताली लगभग एक किलोमीटर दूर, पहाड़ी के ऊपर बने मंडप में सुनाई देती है।",
  },
  warning: {
    "te-IN": "కోటలోని వాళ్లకి ప్రమాదం గురించి హెచ్చరించడానికి ఈ చప్పట్లు వాడేవారని చెబుతారు.",
    "hi-IN": "कहा जाता है कि यह ताली क़िले के लोगों को ख़तरे से ख़बरदार करती थी।",
  },
  why: {
    "te-IN": "దగ్గర్లోని కట్టడానికి తగిలి చప్పుడు తిరిగి వస్తుంది, అందుకే అంత దూరం వినిపిస్తుంది.",
    "hi-IN": "आवाज़ पास की इमारत से टकराकर लौटती है, इसीलिए इतनी दूर सुनाई देती है।",
  },
  kings: {
    "te-IN": "గోల్కొండ కుతుబ్ షాహీ రాజుల ముఖ్య రాజధాని.",
    "hi-IN": "गोलकोंडा क़ुतुब शाही राजाओं की मुख्य राजधानी था।",
  },
  fall: {
    "te-IN": "మొఘల్ చక్రవర్తి ఔరంగజేబు 1687లో ఈ కోటను స్వాధీనం చేసుకున్నాడు.",
    "hi-IN": "मुग़ल बादशाह औरंगज़ेब ने 1687 में इस क़िले पर क़ब्ज़ा किया।",
  },
};
