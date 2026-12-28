// "Powered by Sarvam AI", on every page. Sarvam's own file and wording, by the rules on sarvam.ai/brand-guidelines:
// black on light, white on dark, no effects, and smaller than our own name.
import "./powered.css";

export default function Powered({ dark, className = "" }: { /** It stands on a dark label of its own, over a picture. */ dark?: boolean; className?: string }) {
  return (
    <a className={`powered ${dark ? "powered-dark" : ""} ${className}`} lang="en" href="https://www.sarvam.ai" target="_blank" rel="noreferrer" aria-label="Powered by Sarvam AI">
      Powered by <img src={`/sarvam-wordmark-${dark ? "white" : "black"}.svg`} alt="" width="82" height="13" />
    </a>
  );
}
