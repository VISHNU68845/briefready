"use client";
import { useState } from "react";
import type { Item } from "@/lib/verify";

type Q = { question: string; why: string; priority: string };
const LABEL = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" } as const;
const TBC = "To be confirmed";

function buildBrief(items: Item[]) {
  const confirmed = items.filter((i) => i.status === "confirmed");
  const open = items.filter((i) => i.status !== "confirmed");
  const lines = ["PROJECT BRIEF (draft)", "", "Confirmed from the request:"];
  lines.push(...(confirmed.length ? confirmed.map((i) => `- ${i.category}: ${i.text} (quote: "${i.quote}")`) : ["- Nothing was clearly confirmed."]));
  lines.push("", "Still to be confirmed:");
  lines.push(...(open.length ? open.map((i) => `- ${i.text}: ${TBC}`) : ["- None"]));
  return lines.join("\n");
}
function buildChecklist(items: Item[]) {
  return items.filter((i) => i.category !== "vague term").map((i) => `[ ] ${i.text}${i.status === "confirmed" ? "" : " (" + TBC + ")"}`).join("\n");
}
const order = { high: 0, medium: 1, low: 2 } as Record<string, number>;

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button className="ghost" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? "Copied" : "Copy"}</button>;
}

export default function Home() {
  const [request, setRequest] = useState("");
  const [shown, setShown] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [brief, setBrief] = useState(""); const [checklist, setChecklist] = useState(""); const [questions, setQuestions] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");

  async function analyze() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      const qs: Q[] = [...data.questions].sort((a, b) => (order[a.priority] ?? 3) - (order[b.priority] ?? 3));
      setShown(request); setItems(data.items); setBrief(buildBrief(data.items)); setChecklist(buildChecklist(data.items));
      setQuestions(qs.map((q, n) => `${n + 1}. ${q.question}`).join("\n"));
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    setBusy(false);
  }

  return (
    <main>
      <header><h1>BriefReady</h1><p>Paste a client request. See what is confirmed, what is unclear and what is missing, before you start work.</p></header>
      <section className="input">
        <label htmlFor="req">Project request</label>
        <textarea id="req" rows={6} value={request} onChange={(e) => setRequest(e.target.value)} placeholder="Example: Build a modern website quickly for my bakery. It should have a contact form." />
        <div className="row"><button onClick={analyze} disabled={busy || request.trim().length < 10}>{busy ? "Reviewing request..." : "Review request"}</button>
          <span className="hint">{request.trim().length > 0 && request.trim().length < 10 ? "Too short. Write at least 10 characters." : "The text is sent to an AI service. Remove passwords and private details first."}</span></div>
        {error && <p role="alert" className="error">{error}</p>}
      </section>
      {items.length > 0 && (
        <div className="grid">
          <aside><h2>Original request</h2><blockquote>{shown}</blockquote></aside>
          <div>
            <h2>Review</h2>
            <ul className="items">{items.map((i, n) => (
              <li key={n} className={i.status}><span className="badge">{LABEL[i.status]}</span>
                <div><strong>{i.text}</strong><small>{i.category}{i.source === "rule" ? " · flagged by rule" : ""}</small>
                  {i.quote && <q>{i.quote}</q>}{i.note && <em>{i.note}</em>}</div></li>))}</ul>
            {[["Draft brief", brief, setBrief, 12], ["Deliverables checklist", checklist, setChecklist, 7], ["Questions for the client", questions, setQuestions, 7]].map(([title, val, set, rows]) => (
              <div className="box" key={title as string}><div className="row between"><h2>{title as string}</h2><Copy text={val as string} /></div>
                <textarea rows={rows as number} value={val as string} onChange={(e) => (set as (v: string) => void)(e.target.value)} aria-label={title as string} /></div>))}
          </div>
        </div>)}
    </main>
  );
}
