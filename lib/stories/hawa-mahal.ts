// The windows at Hawa Mahal, and reading "small" and "big". The words are in content/.
import { chosen, family, wordsIn } from "./choice";
import { moreStarts, moreWords } from "../talk";

/** Small windows in the picture, and how many must be open before the room is cool. */
export const WINDOWS = 12, ENOUGH = 9;

const SMALL = family("small smaller smallest little tiny छोटी छोटे छोटा chhoti choti chhote chote लहान छोट्या చిన్న ಸಣ್ಣ ಚಿಕ್ಕ ଛୋଟ ছোট નાની ਛੋਟੀ ചെറിയ chinna siriya chinnadi chinnavi" + moreWords("small"), "சின்ன(?!ம்) சிறி சிறு చిన్న చిన్ని ಸಣ್ಣ ಚಿಕ್ಕ ಪುಟ್ಟ" + moreStarts("small"));
const BIG = family("big bigger biggest large huge बड़ी बड़े बड़ा badi bade bari मोठी मोठ्या मोठे పెద్ద ದೊಡ್ಡ ବଡ଼ বড় મોટી ਵੱਡੀ വലിയ periya perusu pedda peddadi peddavi" + moreWords("big"), "பெரிய பெரிசு பெரிச பெருசு பெருச పెద్ద ದೊಡ್ಡ" + moreStarts("big"));
/** "Open the small ones", in any of these languages. Null when they are saying something else. */
export const readWindow = (words: string) => chosen(wordsIn(words), { small: SMALL, big: BIG }, /\?\s*$/.test(words))?.way ?? null;

const SHUT = family("shut close closed बंद band bandh ಕ್ಲೋಸ್ ಬಂದ್ ಹಾಕು" + moreWords("shut"), "மூடு மூடி மூடலாம் மூடணும் சாத்து சாத்தி మూసి మూసె మూసే మూయ మూద్దాం మూస్ ಮುಚ್ಚ(?!.*(ಬೇಡ|ಬಾರದ|ಲ್ಲ$))" + moreStarts("shut"));
/** "Shut the big window", while it is open. Each part is read alone, because in "close it, nobody should see" the "not" is about seeing. */
export const readShut = (words: string) => words.split(/[,.;!?।]+/).some((part) => !!chosen(wordsIn(part), { shut: SHUT }));
