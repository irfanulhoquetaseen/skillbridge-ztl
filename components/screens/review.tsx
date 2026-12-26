"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { analyseGaps, approvedLevels, can, marketPosts, needsCouncil } from "@/lib/engine";
import { decideProposal, draftNext, editProposal, log, reopenProposal, setRole, useStore } from "@/lib/store";
import { Ids, ScreenHead, Tag, useI18n } from "../ui";
const REASON = "Closes a gap shown by recent job posts.";
export function ReviewScreen() {
  const s = useStore(), { t, n, sk } = useI18n(), posts = useMemo(() => marketPosts(), []);
  const [id, setId] = useState("P-01"), [reason, setReason] = useState(REASON), [err, setErr] = useState(""), [edit, setEdit] = useState<string | null>(null), [msg, setMsg] = useState(""), [fresh, setFresh] = useState(false);
  useEffect(() => { const q = new URLSearchParams(location.search); if (q.get("p")) setId(q.get("p")!); if (q.get("fresh")) setFresh(true); }, []);
  useEffect(() => { if (fresh && s.ready && s.role === "head") { reopenProposal("P-01"); setFresh(false); history.replaceState(null, "", "/app/review"); } }, [fresh, s.ready, s.role]);
  const p = s.proposals.find((x) => x.id === id) ?? s.proposals[0];
  const others = s.proposals.filter((x) => x.id !== p.id), before = analyseGaps(posts, approvedLevels(others)).alignment, after = analyseGaps(posts, approvedLevels([...others, { ...p, status: "approved" }])).alignment;
  const gap = analyseGaps(posts).rows.find((r) => r.skillId === p.skillId), allowed = can(s.role, "review-proposal"), council = needsCouncil(p);
  const open = (x: string) => { setId(x); setErr(""); setMsg(""); setEdit(null); setReason(REASON); log({ agent: "Person", action: "Open proposal", ref: x, mode: "person" }); };
  const act = (st: "approved" | "rejected") => setErr(decideProposal(p.id, st, reason) ?? "");
  const st = (x: typeof p) => x.status === "approved" ? <Tag tone="green">{t("Approved", "অনুমোদিত")}</Tag> : x.status === "rejected" ? <Tag tone="coral">{t("Rejected", "প্রত্যাখ্যাত")}</Tag> : needsCouncil(x) ? <Tag tone="amber">{t("Needs academic council", "একাডেমিক কাউন্সিল প্রয়োজন")}</Tag> : <Tag tone="muted" icon="dot">{t("Waiting for a decision", "সিদ্ধান্তের অপেক্ষায়")}</Tag>;
  return <><ScreenHead title={t("Decide on a course change", "কোর্স পরিবর্তনের সিদ্ধান্ত")} lead={t("Software drafts. The department head decides.", "সফটওয়্যার খসড়া করে। সিদ্ধান্ত নেন বিভাগীয় প্রধান।")} />
    <div className="cols2"><div className="stack">{s.proposals.map((x) => <button key={x.id} className="choice" style={{ padding: 16 }} aria-pressed={x.id === p.id} onClick={() => open(x.id)}><span className="row between"><strong>{x.id} {x.courseCode}</strong>{st(x)}</span><span>{sk(x.skillId)}, {n(x.weeks)} {t(x.weeks === 1 ? "week" : "weeks", "সপ্তাহ")}</span></button>)}
      <button className="btn quiet" disabled={!allowed} onClick={() => { const r = draftNext(); if (r.id) open(r.id); setMsg(r.error ?? ""); }}>{t("Draft a change for the next gap", "পরের ঘাটতির খসড়া করুন")}</button>{msg && <p className="note" role="status">{msg}</p>}</div>
      <div className="panel stack"><div className="row between"><h2>{p.id}: {p.courseCode}</h2>{st(p)}</div>
        {edit === null ? <p style={{ fontSize: 18 }}>{p.text}</p> : <label className="field">{t("Proposal text, up to 40 words", "প্রস্তাব, সর্বোচ্চ ৪০ শব্দ")}<textarea rows={3} maxLength={400} value={edit} onChange={(e) => setEdit(e.target.value)} /></label>}
        <div className="row" style={{ gap: 24 }}><div><div className="figure">{n(before)}% <span aria-hidden="true">→</span><span className="sr">to</span> {n(after)}%</div><p className="small muted">{t("Projected alignment if the skill is taught to level 2", "দক্ষতাটি স্তর ২ পর্যন্ত শেখালে সম্ভাব্য সূচক")}</p></div></div>
        {gap && <p>{sk(p.skillId)}: {t(`${gap.posts} of 20 posts, taught level ${gap.taught}, gap ${gap.gap}`, `২০টির মধ্যে ${n(gap.posts)}টি পোস্ট, স্তর ${n(gap.taught)}, ঘাটতি ${n(gap.gap)}`)} <Ids ids={["R6", "R10"]} /></p>}
        <hr className="rule" />
        {p.status !== "pending" ? <div className="stack s8" role="status">{st(p)}<p>{t("Audit reference", "অডিট রেফারেন্স")}: <strong>{p.auditRef}</strong></p><p>{t("Reason", "কারণ")}: {p.reason}</p><p className="small muted">{p.reviewer}</p><div className="row"><Link className="btn" href="/app/curriculum">{t("See the bridge close", "সেতু জোড়া লাগা দেখুন")}</Link><Link className="btn quiet" href="/audit">{t("Open audit log", "অডিট লগ খুলুন")}</Link>{allowed && <button className="btn quiet" onClick={() => reopenProposal(p.id)}>{t("Reopen proposal", "আবার খুলুন")}</button>}</div></div> : <>
          <label className="field">{t("Reason for your decision", "সিদ্ধান্তের কারণ")}<input value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} /></label>
          {edit === null ? <div className="row"><button className="btn" disabled={!s.ready || !allowed || council} onClick={() => act("approved")}>{t("Approve", "অনুমোদন করুন")}</button><button className="btn quiet" disabled={!allowed} onClick={() => act("rejected")}>{t("Reject", "প্রত্যাখ্যান")}</button><button className="btn quiet" disabled={!allowed} onClick={() => setEdit(p.text)}>{t("Edit text", "লেখা বদলান")}</button></div>
            : <div className="row"><button className="btn" onClick={() => { const e = editProposal(p.id, edit, reason); setErr(e ?? ""); if (!e) setEdit(null); }}>{t("Save text", "সংরক্ষণ")}</button><button className="btn quiet" onClick={() => { setEdit(null); setErr(""); }}>{t("Cancel edit", "বাতিল")}</button></div>}
          {!allowed && s.ready && <div className="note warn"><p>{t("Only the department head can decide.", "শুধু বিভাগীয় প্রধান সিদ্ধান্ত নিতে পারেন।")}</p><button className="btn quiet" onClick={() => setRole("head")}>{t("Switch to department head", "বিভাগীয় প্রধান হিসেবে দেখুন")}</button></div>}
          {council && <p className="note warn">{t("Needs academic council: the change is longer than 2 weeks (R10), so it cannot be approved here.", "একাডেমিক কাউন্সিল প্রয়োজন: পরিবর্তন ২ সপ্তাহের বেশি (R10), তাই এখানে অনুমোদন করা যাবে না।")}</p>}</>}
        {err && <p className="note bad" role="alert">{err}</p>}</div></div></>;
}
