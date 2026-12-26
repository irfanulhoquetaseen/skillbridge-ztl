"use client";
import { useEffect, useMemo, useState } from "react";
import type { Extraction, Mode } from "@/lib/domain";
import { MAX_POST, checkExtraction, extract, redact, seedPosts } from "@/lib/engine";
import { recordExtraction, select, useStore } from "@/lib/store";
import { Ids, ScreenHead, Tag, useI18n } from "../ui";
async function read(text: string, known: { id: string; text: string }[], live: boolean): Promise<{ x: Extraction; mode: Mode; fellBack: boolean }> {
  const rules = extract(text, known);
  if (!live) return { x: rules, mode: "rules", fellBack: false };
  try {
    const r = await fetch("/api/extract", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: redact(text) }), signal: AbortSignal.timeout(8500) });
    const j = await r.json();
    if (!r.ok || !checkExtraction(j, text).ok) throw 0;
    const none = j.skills.length === 0;
    return { mode: "live-ai", fellBack: false, x: { ...rules, skills: j.skills.map((s: Extraction["skills"][number]) => ({ ...s, at: text.indexOf(s.quote), cue: "", cueAt: -1 })), unmapped: j.unmapped, confidence: rules.conflicts.length ? Math.min(j.confidence, 0.6) : j.confidence, flags: [...rules.flags.filter((f) => f.code !== "E1" && f.code !== "E3"), ...(none ? [{ code: "E1" as const, text: "No measurable skill found" }] : []), ...(j.unmapped.length ? [{ code: "E3" as const, text: `Unmapped: ${j.unmapped.join(", ")}. Not guessed.` }] : [])], question: none ? "Which tools or tasks will this person use in the first month, and at what level?" : null } };
  } catch { return { x: rules, mode: "rules", fellBack: true }; }
}
export function JobsScreen() {
  const s = useStore(), { t, n, sk } = useI18n(), posts = useMemo(() => seedPosts(), []);
  const [id, setId] = useState("J-01"), [own, setOwn] = useState(""), [res, setRes] = useState<{ x: Extraction; mode: Mode; fellBack: boolean } | null>(null), [busy, setBusy] = useState(false), [hot, setHot] = useState("");
  useEffect(() => { const q = new URLSearchParams(location.search).get("job"); if (q && posts.some((p) => p.id === q)) setId(q); }, [posts]);
  const post = posts.find((p) => p.id === id), text = post?.text ?? own, x = res?.x;
  const why = !text.trim() ? t("Write a job post first.", "আগে একটি পোস্ট লিখুন।") : text.length > MAX_POST ? t("The post is over 2,000 characters.", "পোস্টটি ২,০০০ অক্ষরের বেশি।") : "";
  async function run() {
    setBusy(true);
    const i = posts.findIndex((p) => p.id === id);
    const r = await read(text, i < 0 ? posts : posts.slice(0, i), s.aiOn && s.live);
    recordExtraction(post?.id ?? "Own post", r.x, r.mode); setRes(r); setBusy(false);
  }
  const marks = useMemo(() => {
    if (!x) return [text];
    const spans: { a: number; b: number; k: string; id: string }[] = [];
    const add = (a: number, l: number, k: string, sid: string) => { if (a >= 0 && l && !spans.some((q) => a < q.b && q.a < a + l)) spans.push({ a, b: a + l, k, id: sid }); };
    x.skills.forEach((q) => add(q.at, q.quote.length, "", q.skillId)); x.skills.forEach((q) => add(q.cueAt, q.cue.length, "cue", ""));
    x.flags.filter((f) => f.quote).forEach((f) => f.quote!.split(", ").forEach((q) => add(text.indexOf(q), q.length, "flag", "")));
    const out: React.ReactNode[] = []; let p = 0;
    spans.sort((a, b) => a.a - b.a).forEach((q) => { out.push(text.slice(p, q.a), <mark key={q.a} className={q.id && q.id === hot ? "hot" : q.k} onMouseEnter={() => setHot(q.id)} onMouseLeave={() => setHot("")}>{text.slice(q.a, q.b)}</mark>); p = q.b; });
    return [...out, text.slice(p)];
  }, [x, text, hot]);
  const review = x && x.skills.length > 0 && (x.confidence < s.threshold || x.conflicts.length > 0);
  return <><ScreenHead title={t("Read a job post", "চাকরির পোস্ট পড়ুন")} lead={t("Turn a post in Bangla, Banglish or English into skills with weights.", "বাংলা, বাংলিশ বা ইংরেজি পোস্ট থেকে দক্ষতা ও গুরুত্ব বের করুন।")} />
    <div className="cols2"><div className="stack">
      <label className="field">{t("Job post", "চাকরির পোস্ট")}<select value={id} onChange={(e) => { setId(e.target.value); setRes(null); if (e.target.value !== "own") select({ job: posts.find((p) => p.id === e.target.value)!.set === "market" ? e.target.value : s.job }); }}>
        <optgroup label={t("Market posts", "বাজারের পোস্ট")}>{posts.filter((p) => p.set === "market").map((p) => <option key={p.id} value={p.id}>{p.id} {p.title}</option>)}</optgroup><optgroup label={t("Test samples, not counted in demand", "পরীক্ষার নমুনা, চাহিদায় গণনা হয় না")}>{posts.filter((p) => p.set === "test").map((p) => <option key={p.id} value={p.id}>{p.id} {p.title}</option>)}</optgroup><option value="own">{t("Write my own post", "নিজের পোস্ট লিখব")}</option></select></label>
      {id === "own" ? <label className="field">{t("Post text", "পোস্টের লেখা")}<textarea rows={6} maxLength={MAX_POST} value={own} onChange={(e) => { setOwn(e.target.value); setRes(null); }} placeholder="Excel and SQL are required. Python is a plus." /><span className="muted num">{n(own.length)} / {n(MAX_POST)}</span></label> : <p className="small muted">{post?.employer}{s.ready && post && `, ${new Date(post.postedAt).toLocaleDateString(s.lang === "bn" ? "bn-BD" : "en-GB")}`}</p>}
      {(id !== "own" || x) && <div className="panel post">{marks}</div>}
      <div className="row"><button className="btn" disabled={busy || !!why || !s.ready} onClick={run}>{busy ? t("Reading the post…", "পোস্ট পড়া হচ্ছে…") : t("Extract skills", "দক্ষতা বের করুন")}</button>{why && <span className="small muted">{why}</span>}</div>
      {x && x.skills.length > 0 && <p className="small muted">{t("Solid underline: skill. Dotted underline: wording that sets the weight.", "সরল রেখা: দক্ষতা। বিন্দু রেখা: যে শব্দ থেকে গুরুত্ব এসেছে।")}</p>}
    </div>
    <div className="stack" aria-live="polite">
      {!x && <div className="prompt"><h2>{t("Skills will appear here", "দক্ষতা এখানে দেখা যাবে")}</h2><p>{t("Click Extract skills. Each skill comes with the exact words it was found in.", "“দক্ষতা বের করুন” চাপুন। প্রতিটি দক্ষতার সঙ্গে পোস্টের হুবহু শব্দ থাকবে।")}</p></div>}
      {x && x.skills.length === 0 && <div className="stack"><h2>{t("No measurable skill found", "পরিমাপযোগ্য দক্ষতা পাওয়া যায়নি")}</h2><p>{t("No score is invented. Ask the employer one question:", "কোনো স্কোর বানানো হয়নি। নিয়োগদাতাকে একটি প্রশ্ন করুন:")}</p><p className="panel"><strong>{t(x.question!, "প্রথম মাসে এই ব্যক্তি কোন টুল বা কাজ করবেন, এবং কোন স্তরে?")}</strong></p><Ids ids={["E1"]} /></div>}
      {x && x.skills.length > 0 && <><div className="row between"><h2>{n(x.skills.length)} {t(x.skills.length === 1 ? "skill found" : "skills found", "টি দক্ষতা পাওয়া গেছে")}</h2><Ids ids={["R1", "R4"]} /></div>
        <div className="tablewrap"><table><thead><tr><th>{t("Skill", "দক্ষতা")}</th><th>{t("Exact words", "হুবহু শব্দ")}</th><th className="r">{t("Level", "স্তর")}</th><th className="r">{t("Weight", "গুরুত্ব")}</th></tr></thead><tbody>
          {x.skills.map((q) => <tr key={q.skillId} className={hot === q.skillId ? "hot" : ""} onMouseEnter={() => setHot(q.skillId)} onMouseLeave={() => setHot("")}><td><strong>{sk(q.skillId)}</strong></td><td>“{q.quote}”{q.cue && <span className="muted"> … “{q.cue}”</span>}</td><td className="r">{n(q.level)}</td><td className="r">{n(q.weight)}</td></tr>)}
          <tr><td colSpan={3}><strong>{t("Total weight", "মোট গুরুত্ব")}</strong></td><td className="r"><strong>{n(x.skills.reduce((a, q) => a + q.weight, 0))}</strong></td></tr></tbody></table></div></>}
      {x && <div className="stack s8">{x.flags.filter((f) => f.code !== "E1").map((f) => <div key={f.code} className="note warn"><Tag tone="amber">{f.code}: {f.text}</Tag>{f.quote && <div className="muted">“{f.quote}”</div>}</div>)}
        {x.conflicts.map((c) => <div key={c.skillId} className="note">{sk(c.skillId)}: {c.quotes.map((q) => `“${q}”`).join(" / ")}</div>)}
        {review && <div className="note warn">{t("A person must check this result. It is now in the review queue on the Admin page.", "একজন মানুষকে ফলটি যাচাই করতে হবে। এটি অ্যাডমিন পাতার তালিকায় আছে।")}</div>}
        <p className="small muted">{t("Confidence", "আস্থা")} {n(Math.round(x.confidence * 100))}%. {res!.mode === "rules" ? t("Read in Rules mode.", "রুলস মোডে পড়া হয়েছে।") : t("Read by live AI, then checked by code.", "এআই পড়েছে, কোড যাচাই করেছে।")} {res!.fellBack && t("Live AI did not return a valid answer, so rules were used.", "এআই সঠিক উত্তর দেয়নি, তাই নিয়ম ব্যবহার হয়েছে।")}</p></div>}
    </div></div></>;
}
