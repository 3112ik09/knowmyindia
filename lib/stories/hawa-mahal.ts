// The windows at Hawa Mahal, and reading "small" and "big". The words are in content/.
import { chosen, list, wordsIn } from "./choice";

/** Small windows in the picture, and how many must be open before the room is cool. */
export const WINDOWS = 12, ENOUGH = 9;

const SMALL = list("small smaller smallest little tiny छोटी छोटे छोटा chhoti choti chhote chote लहान छोट्या చిన్న ಸಣ್ಣ ಚಿಕ್ಕ ଛୋଟ ছোট નાની ਛੋਟੀ சின்ன சிறிய ചെറിയ");
const BIG = list("big bigger biggest large huge बड़ी बड़े बड़ा badi bade bari मोठी मोठ्या मोठे పెద్ద ದೊಡ್ಡ ବଡ଼ বড় મોટી ਵੱਡੀ பெரிய വലിയ");
/** "Open the small ones", in any of these languages. Null when they are saying something else. */
export const readWindow = (words: string) => chosen(wordsIn(words), { small: SMALL, big: BIG })?.way ?? null;
