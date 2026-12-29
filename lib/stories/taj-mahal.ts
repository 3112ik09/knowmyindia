// The four towers of the clay model, and reading "in", "straight" and "out". The words are in content/.
import { chosen, family, list, wordsIn, type Words } from "./choice";

export type Lean = "in" | "straight" | "out";

const IN = family("in inside inward inwards andar undar अंदर अन्दर भीतर உள்ள आत आतमध्ये", "உள்ளே உள்ளா உள்ப உள்பு உட்ப உட்பு உள்நோ లోపల లోపలి లోనికి ಒಳಗ ಒಳಕ್ಕ ಒಳಮು आतल ভেতর ভিতর અંદર അകത്ത ഉള്ളില ഉള്ളിലേ ਅੰਦਰ ଭିତର");
const OUT = family("out outside outward outwards bahar baahar बाहर", "வெளிய வெளிப்ப வெளிப்பு வெளிநோ బయట బయటి వెలుప ಹೊರಗ ಹೊರಕ್ಕ ಹೊರಮು बाहेर বাইর বাহির બહાર പുറത്ത ਬਾਹਰ ବାହାର");
const STRAIGHT = family("straight upright vertical seedha seedhe seedhi sidha sidhe sidhi सीधा सीधे सीधी सरळ ताठ সোজা খাড়া", "நேராக நேரா நேரே நிமிர் செங்குத்த నిటారు నేరుగా తిన్నగా నిలువు ನೇರ ನೆಟ್ಟ સીધ നേരെ നേരേ നിവർന്ന ਸਿੱਧ ਸਿਧ ସିଧ ସଳଖ");

/** In English these are everyday words, as in "in the morning" and "find out". */
const COMMON = list("in inside out outside"), AWAY = list("away home on to ahead");
const TILT = list("lean leans leaning leaned tilt tilts tilted tilting bend bent slant slanted tip tipped point pointing face facing fall falling turn turned");
/** Said around the choice, without adding anything to it. */
const AROUND = list("please okay ok yes um uh hmm so well maybe i think say go choose pick want let's lets try with make keep put set have them they it all four the a tower towers minaret minarets should stand must be do now then this time again just not no and but don't inward inwards outward outwards straight");
/** "Let's go inside" is about walking, not about the towers. */
const WALK = list("चलो चले चलिए चलते चलना जाओ जाना जाए जाऊ जाकर जाते हू चल चला चलूया जाऊया जायचं যাই যাব যাবো চলো চল જઈએ જવું ચાલો ਚੱਲ ਚੱਲੀਏ ਚੱਲੋ ਜਾਈਏ ਜਾਣਾ ଯିବା ଚାଲ ଯାଅ chalo chalein chale jao jana jaana hoon hu"), SOUTH_WALK = /^(போக|போலா|போவ|போய்|வாங்க|వెళ|వెళ్|పోదా|ಹೋಗ|ಹೋಗೋ|ಬಾ$|പോക|പോയ)/;

/** How the towers should stand, in any of our languages. Null when they are saying something else. */
export function readLean(words: string): Lean | null {
  const all = wordsIn(words).split(" ").filter(Boolean);
  if (all.some((w) => WALK.has(w) || SOUTH_WALK.test(w))) return null;
  const only = all.every((w) => COMMON.has(w) || AROUND.has(w));
  const means = (w: string, i: number) => {
    if (w === "straight") return !AWAY.has(all[i + 1]);
    if (!COMMON.has(w)) return true;
    const next = all[i + 1], place = ["the", "a", "my", "this", "that"].includes(next) && !/^(tower|minaret)/.test(all[i + 2] ?? "");
    return only || (!place && all.slice(0, i).some((x) => TILT.has(x)));
  };
  // A word that does not mean a way of standing keeps its place, so that "not" still belongs to the right one.
  return chosen(all.map((w, i) => (means(w, i) ? w : "-")).join(" "), { in: IN, straight: STRAIGHT, out: OUT } satisfies Record<Lean, Words>)?.way ?? null;
}
