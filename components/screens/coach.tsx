"use client";
import { useMemo, useState } from "react";
import { analyseGaps, bestNextSkill, coach, marketPosts, type Answer } from "@/lib/engine";
import { STUDENTS } from "@/lib/seed";
import { log, useStore } from "@/lib/store";
import { Ids, ScreenHead, useI18n } from "../ui";
export function CoachScreen() {
  const s = useStore(), { t, n, sk, bn } = useI18n(), posts = useMemo(() => marketPosts(), []), report = useMemo(() => analyseGaps(posts), [posts]);
  const [a, setA] = useState<(Answer & { q: string; first: boolean }) | null>(null), [text, setText] = useState("");
  const student = STUDENTS.find((x) => x.id === s.student) ?? STUDENTS[0], post = posts.find((p) => p.id === s.job) ?? posts[0], best = bestNextSkill(student, post);
  const ask = (q: string, first = false) => { const r = coach(q, student, post, report); setA({ ...r, q, first }); log({ agent: "Career Coach", action: "Answer question", ref: post.id, after: r.found ? "Answered with IDs" : "No data", reason: r.refs.join(", ") }); };
  const Q: [string, string][] = [["Which skill should I learn first?", "আগে কোন দক্ষতা শিখব?"], ["Why is my score what it is?", "আমার স্কোর এমন কেন?"], ["How many posts ask for SQL?", "কতটি পোস্ট এসকিউএল চায়?"]];
  return <><ScreenHead title={t("Ask the career coach", "ক্যারিয়ার কোচ")} lead={t(`Answers use only the match for ${student.name} and ${post.id}, and always show their sources.`, `উত্তর আসে শুধু ${student.name} ও ${post.id}-এর তথ্য থেকে, উৎসসহ।`)} />
    <div className="cols2"><div className="stack">{Q.map(([e, b], i) => <button key={e} className="choice" aria-pressed={a?.q === e} disabled={!s.ready} onClick={() => ask(e, i === 0)}><strong>{t(e, b)}</strong></button>)}
      <form className="stack s8" onSubmit={(e) => { e.preventDefault(); if (text.trim()) ask(text.trim()); }}><label className="field">{t("Or ask your own question", "অথবা নিজের প্রশ্ন লিখুন")}<input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} /></label><div className="row"><button className="btn" disabled={!text.trim()}>{t("Ask the coach", "কোচকে জিজ্ঞাসা করুন")}</button>{!text.trim() && <span className="small muted">{t("Write a question first.", "আগে একটি প্রশ্ন লিখুন।")}</span>}</div></form></div>
      <div aria-live="polite">{!a ? <div className="prompt"><h2>{t("The answer will appear here", "উত্তর এখানে দেখা যাবে")}</h2><p>{t("Choose a question. The coach never promises a job.", "একটি প্রশ্ন বেছে নিন। কোচ কখনো চাকরির নিশ্চয়তা দেয় না।")}</p></div> : <div className="stack"><p className="small muted">{a.q}</p>{a.first && best && <><h2>{sk(best.skillId)}</h2><div className="figure">{t(`${best.before}% to ${best.after}%`, `${n(best.before)}% থেকে ${n(best.after)}%`)}</div></>}<p>{bn && a.first && best ? `আগে ${sk(best.skillId)} শিখুন। প্রমাণসহ স্তর ${n(best.required)}-এ পৌঁছালে ${post.id}-এর ম্যাচ ${n(best.before)}% থেকে ${n(best.after)}% হবে।` : bn && !a.found ? "এ বিষয়ে আমার কাছে তথ্য নেই" : a.text}</p>{a.found && <div className="row"><span className="small muted">{t("Rules and records used", "ব্যবহৃত নিয়ম ও রেকর্ড")}</span><Ids ids={a.refs} /></div>}<p className="note">{t("Written from fixed templates in Rules mode and checked by code. For personal advice, speak to your department adviser.", "রুলস মোডে নির্দিষ্ট ছাঁচ থেকে লেখা ও কোড দিয়ে যাচাই করা। ব্যক্তিগত পরামর্শের জন্য উপদেষ্টার সঙ্গে কথা বলুন।")}</p></div>}</div></div></>;
}
