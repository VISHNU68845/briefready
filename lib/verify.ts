export type Status = "confirmed" | "unclear" | "missing";
export interface Item { category: string; text: string; status: Status; quote: string; note: string; source: "ai" | "rule"; }

const VAGUE = ["modern","simple","quickly","quick","asap","fast","soon","clean","professional","user-friendly","easy","nice","good","beautiful","minimal","premium","best","scalable","secure","responsive","cheap","affordable","urgent"];

const norm = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ").trim();

// A quote counts only if it appears word-for-word (ignoring case and spacing) in the original request.
export function quoteExists(original: string, quote: string): boolean {
  const q = norm(quote);
  return q.length > 0 && norm(original).includes(q);
}

// "No quote, no Confirmed": confirmed points without a real quote become unclear; unclear points with a fake quote lose it.
export function verifyItems(original: string, items: Item[]): Item[] {
  return items.map((it) => {
    if (it.status === "missing") return { ...it, quote: "" };
    if (quoteExists(original, it.quote)) return it;
    if (it.status === "confirmed") return { ...it, status: "unclear", quote: "", note: "Downgraded: the quote was not found in the original request. " + it.note };
    return { ...it, quote: "" };
  });
}

// Rule-based vague-word detection, independent of the AI.
export function findVagueTerms(original: string): Item[] {
  const found: Item[] = [];
  for (const w of VAGUE) {
    const m = new RegExp("\\b" + w.replace("-", "[- ]") + "\\b", "i").exec(original);
    if (m) found.push({ category: "vague term", text: `"${m[0]}" can mean different things to different people`, status: "unclear", quote: m[0], note: "Ask what this means in measurable terms.", source: "rule" });
  }
  return found;
}
