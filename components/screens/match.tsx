"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { bestNextSkill, marketPosts, matchScore } from "@/lib/engine";
import { STUDENTS, planFor } from "@/lib/seed";
import { log, select, useStore } from "@/lib/store";
import { Ids, ScoreBar, ScreenHead, Tag, useI18n } from "../ui";
const PLAN_BN = ["একটি এক্সেল ফাইল ও একটি এসকিউএল টেবিল পাওয়ার বিআই-তে যুক্ত করুন", "ডেটা পরিষ্কার করে সহজ মডেল বানান", "৪টি চার্ট ও একটি ফিল্টারসহ এক পাতার ড্যাশবোর্ড বানান", "প্রকাশ করুন, এক পাতা ব্যাখ্যা লিখুন, শিক্ষকের মূল্যায়ন নিন"];
export function MatchScreen() {
  const s = useStore(), { t, n, sk, bn } = useI18n(), posts = useMemo(() => marketPosts(), []);
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const student = STUDENTS.find((x) => x.id === s.student) ?? STUDENTS[0], post = posts.find((p) => p.id === s.job) ?? posts[0];
  const now = useMemo(() => matchScore(student, post), [student, post]), best = useMemo(() => bestNextSkill(student, post), [student, post]);
  const sim = useMemo(() => (best ? matchScore(student, post, { [best.skillId]: best.required }) : now), [best, student, post, now]);
  const m = stage === 2 ? sim : now;
  const calc = () => { setStage(1); log({ agent: "Checker", action: "Calculate match", ref: `${student.id} ${post.id}`, after: `${now.score}%`, reason: "R2, R3" }); };
  const simulate = () => { if (!best) return; setStage(1); requestAnimationFrame(() => requestAnimationFrame(() => setStage(2))); log({ agent: "Checker", action: "Simulate learning", ref: `${student.id} ${post.id}`, before: `${now.score}%`, after: `${sim.score}%`, reason: `${best.skillId} to level ${best.required}, R2` }); };
  const pick = (p: { student?: string; job?: string }) => { select(p); setStage(0); };
  const status = (r: (typeof m.rows)[number]) => stage === 2 && r.skillId === best?.skillId ? <Tag tone="ink" icon="dot">{t("Simulated", "অনুমিত")}</Tag> : r.status === "proven" ? <Tag tone="green">{t("Proven", "প্রমাণিত")}</Tag> : r.status === "claimed" ? <Tag tone="amber">{t("Claimed, not proven", "দাবি আছে, প্রমাণ নেই")}</Tag> : <Tag tone="coral">{t("Missing", "অনুপস্থিত")}</Tag>;
  return <><ScreenHead title={t("How well do I match this job?", "এই চাকরির সঙ্গে আমার মিল কতটা?")} lead={t("Only skills with evidence earn points.", "শুধু প্রমাণিত দক্ষতায় পয়েন্ট মেলে।")} />
    <div className="cols2"><div className="stack s24">
      <div className="cols2" style={{ gap: 16 }}><label className="field">{t("Student", "শিক্ষার্থী")}<select value={student.id} onChange={(e) => pick({ student: e.target.value })}>{STUDENTS.map((x) => <option key={x.id} value={x.id}>{x.id} {x.name}</option>)}</select></label>
        <label className="field">{t("Job", "চাকরি")}<select value={post.id} onChange={(e) => pick({ job: e.target.value })}>{posts.map((p) => <option key={p.id} value={p.id}>{p.id} {p.title}</option>)}</select></label></div>
      <div className="row"><button className={`btn ${stage ? "quiet" : ""}`} disabled={!s.ready} onClick={calc}>{t("Calculate match", "ম্যাচ হিসাব করুন")}</button><button className={`btn ${stage === 1 ? "" : "quiet"}`} disabled={!s.ready || !best} onClick={simulate}>{best ? t(`Simulate learning ${sk(best.skillId)}`, `${sk(best.skillId)} শেখার প্রভাব দেখুন`) : t("Nothing left to learn for this job", "এই চাকরির জন্য আর কিছু বাকি নেই")}</button></div>
      <div aria-live="polite">{stage === 0 ? <div className="prompt"><h2>{t("Your score will appear here", "স্কোর এখানে দেখা যাবে")}</h2><p>{t("Click Calculate match to compare proven skills with the job.", "প্রমাণিত দক্ষতার সঙ্গে চাকরির তুলনা দেখতে “ম্যাচ হিসাব করুন” চাপুন।")}</p></div> :
        <div className="stack"><div className="row" style={{ alignItems: "flex-end", gap: 24 }}><div className="big">{n(m.score)}%</div><div className="stack s8"><strong className="num">{bn ? `${n(m.total)} পয়েন্টের মধ্যে ${n(Math.round(m.points * 10) / 10)}` : `${Math.round(m.points * 10) / 10} of ${m.total} points`}</strong>{stage === 2 && <Tag tone="ink" icon="dot">{t(`Simulated: from ${now.score}% to ${sim.score}%`, `অনুমিত: ${n(now.score)}% থেকে ${n(sim.score)}%`)}</Tag>}<Ids ids={["R2", "R3", post.id]} /></div></div><ScoreBar points={m.points} total={m.total} /></div>}</div>
      <p className="note">{t("Scores guide learning. They must not be used to reject applicants. Talk to your department adviser if a score looks wrong.", "স্কোর শেখার দিকনির্দেশ দেয়। আবেদনকারী বাদ দিতে এটি ব্যবহার করা যাবে না। ভুল মনে হলে বিভাগের উপদেষ্টার সঙ্গে কথা বলুন।")}</p>
    </div>
    <div className="stack s24">{stage === 0 ? <div className="stack"><h2>{post.title}</h2><p className="muted">{post.employer}</p><p>{post.text}</p></div> : <><div className="tablewrap"><table><caption>{t("Why this score", "স্কোরের কারণ")}</caption><thead><tr><th>{t("Skill", "দক্ষতা")}</th><th className="r">{t("Required", "প্রয়োজন")}</th><th className="r">{t("Proven", "প্রমাণিত")}</th><th>{t("Evidence", "প্রমাণ")}</th><th className="r">{t("Points", "পয়েন্ট")}</th></tr></thead><tbody>{m.rows.map((r) => <tr key={r.skillId}><td><strong>{sk(r.skillId)}</strong></td><td className="r">{n(r.required)}</td><td className="r">{n(r.proven)}</td><td>{status(r)}{r.evidence && <div className="small muted">{r.evidence}</div>}</td><td className="r">{n(Math.round(r.points * 10) / 10)}/{n(r.weight)}</td></tr>)}</tbody></table></div>
      {stage === 2 && best && <section className="stack"><h2>{t("Your 4-week plan", "৪ সপ্তাহের পরিকল্পনা")}</h2><ol className="stack s8">{(bn && best.skillId === "powerbi" ? PLAN_BN : planFor(best.skillId)).map((p, i) => <li key={i}><strong>{t("Week", "সপ্তাহ")} {n(i + 1)}:</strong> {p}</li>)}</ol><div><Link className="btn" href="/app/coach">{t("Ask the career coach", "ক্যারিয়ার কোচকে জিজ্ঞাসা করুন")}</Link></div></section>}</>}</div></div></>;
}
