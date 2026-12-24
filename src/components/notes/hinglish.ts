/**
 * Two rules from Legally AI's voice service, carried over as they are:
 * voice/server/llm/transcript_repair.py and voice/server/pipeline/endpointing.py.
 */

/** voice/server/config.py: vad_stop_secs and endpoint_extra_patience_s */
export const PAUSE = 0.65;
export const PATIENCE = 0.6;

const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const LABELS: Record<string, string> = {
  section: "Section", dhara: "Section", dafa: "Section",
  article: "Article", anuchhed: "Article", anuched: "Article",
};

const NUMBER = `(?:${["hundred", "and", ...Object.keys(UNITS), ...Object.keys(TENS)]
  .sort((a, b) => b.length - a.length)
  .join("|")})`;
const LABEL = Object.keys(LABELS).join("|");
const SPOKEN_REF = new RegExp(`\\b(${LABEL})\\s+(${NUMBER}(?:\\s+${NUMBER}){0,4})(\\s*)`, "gi");
const DIGIT_REF = new RegExp(`\\b(${LABEL})\\s+(\\d{1,4})(?:\\s?([a-dA-D]))?\\b`, "gi");

const SWAPS: [RegExp, string][] = [
  [/\bn\.?\s?i\.?\s+act\b/gi, "NI Act"],
  [/\bnegotiable instrument(s)? act\b/gi, "Negotiable Instruments Act"],
  [/\bcheck bounce\b/gi, "cheque bounce"],
  [/\bcheck bounse\b/gi, "cheque bounce"],
  [/\bi\.?\s?p\.?\s?c\b/gi, "IPC"],
  [/\bindian penal code\b/gi, "Indian Penal Code"],
  [/\bc\.?\s?r\.?\s?p\.?\s?c\b/gi, "CrPC"],
  [/\bc\.?\s?p\.?\s?c\b(?!\w)/gi, "CPC"],
  [/\bpocso\b/gi, "POCSO Act"],
  [/\bpokso\b/gi, "POCSO Act"],
  [/\bndps\b/gi, "NDPS Act"],
  [/\barticle (\d{1,3})\b/gi, "Article $1"],
  [/\bfir\b/gi, "FIR"],
  [/\banticipatory bell\b/gi, "anticipatory bail"],
  [/\bbell application\b/gi, "bail application"],
  [/\bwrit petition\b/gi, "writ petition"],
  [/\bhabeas? corpus\b/gi, "habeas corpus"],
  [/\bmoter vehicles? act\b/gi, "Motor Vehicles Act"],
  [/\bhindu marriage act\b/gi, "Hindu Marriage Act"],
  [/\bdomestic violence act\b/gi, "Domestic Violence Act"],
  [/\bdowry prohibition act\b/gi, "Dowry Prohibition Act"],
  [/\bconsumer protection act\b/gi, "Consumer Protection Act"],
  [/\brent control act\b/gi, "Rent Control Act"],
  [/\bspecific relief act\b/gi, "Specific Relief Act"],
  [/\blimitation act\b/gi, "Limitation Act"],
  [/\barbitration act\b/gi, "Arbitration Act"],
  // voice/vocab/legal_terms.txt
  ...(
    [
      ["check bounce", "cheque bounce"],
      ["check dishonor", "cheque dishonour"],
      ["check dishonour", "cheque dishonour"],
      ["anticipatory bell", "anticipatory bail"],
      ["regular bell", "regular bail"],
      ["interim bell", "interim bail"],
      ["default bell", "default bail"],
      ["bell application", "bail application"],
      ["bell bond", "bail bond"],
      ["four ninety eight a", "498A"],
      ["four nine eight a", "498A"],
      ["one twenty b", "120B"],
      ["ipc four twenty", "IPC Section 420"],
      ["sarfesi", "SARFAESI"],
      ["sarfaesi act", "SARFAESI Act"],
      ["rera act", "RERA"],
      ["pokso", "POCSO"],
      ["nclt tribunal", "NCLT"],
      ["res judicata", "res judicata"],
      ["vakalat nama", "vakalatnama"],
      ["lok adalat", "Lok Adalat"],
      ["suo moto", "suo motu"],
      ["suo motto", "suo motu"],
      ["habeus corpus", "habeas corpus"],
      ["habeas corpes", "habeas corpus"],
      ["slp petition", "special leave petition"],
      ["moter accident", "motor accident"],
      ["striidhan", "streedhan"],
      ["stri dhan", "streedhan"],
    ] as const
  ).map(([wrong, right]): [RegExp, string] => [new RegExp(`\\b${wrong}\\b`, "gi"), right]),
];

/** "one thirty eight", "one three eight" and "one hundred and thirty eight" are all 138. */
function toNumber(words: string) {
  const tokens = words.trim().toLowerCase().split(/\s+/).filter((t) => t && t !== "and");
  if (!tokens.length) return null;
  if (tokens.length > 1 && tokens.every((t) => UNITS[t] < 10)) return Number(tokens.map((t) => UNITS[t]).join(""));
  const parts: number[] = [];
  let current = 0;
  for (const t of tokens) {
    if (t === "hundred") current = (current || 1) * 100;
    else if (t in TENS) {
      if (current && current < 20) {
        parts.push(current);
        current = 0;
      }
      current += TENS[t];
    } else if (t in UNITS) {
      if (current && current % 10 === 0) current += UNITS[t];
      else if (current) {
        parts.push(current);
        current = UNITS[t];
      } else current = UNITS[t];
    } else return null;
  }
  parts.push(current);
  return Number(parts.join(""));
}

export function repair(text: string) {
  let out = text.replace(SPOKEN_REF, (whole, label: string, words: string, gap: string) => {
    const n = toNumber(words);
    return n === null ? whole : `${LABELS[label.toLowerCase()]} ${n}${gap}`;
  });
  out = out.replace(
    DIGIT_REF,
    (_, label: string, digits: string, letter?: string) =>
      `${LABELS[label.toLowerCase()]} ${digits}${letter ? letter.toUpperCase() : ""}`
  );
  for (const [pattern, right] of SWAPS) out = out.replace(pattern, right);
  return out;
}

const TAILS = new Set(
  (
    "ka ke ki ko se mein me pe par tak wala wale wali aur lekin magar kyunki agar jab phir toh to " +
    "and but or so because if when then that uh um umm hmm matlab yaani like basically actually " +
    "section dhara dafa article act under"
  ).split(" ")
);
const NUMBER_WORDS = new Set([...Object.keys(UNITS).filter((w) => w !== "zero"), ...Object.keys(TENS), "hundred"]);

/** Why the sentence sounds unfinished, or null. When it does, the voice service waits longer before replying. */
export function unfinished(input: string): "comma" | "number" | { word: string } | null {
  const text = input.trim().toLowerCase();
  if (!text) return null;
  if (/[,…]\s*$/.test(text)) return "comma";
  const last = (text.split(/[\s,]+/).at(-1) ?? "").replace(/^[.!?]+|[.!?]+$/g, "");
  const cites = ["section", "dhara", "dafa", "article"].some((w) => text.includes(w));
  if (cites && (/\b\d{1,4}$/.test(text) || NUMBER_WORDS.has(last))) return "number";
  return TAILS.has(last) ? { word: last } : null;
}
