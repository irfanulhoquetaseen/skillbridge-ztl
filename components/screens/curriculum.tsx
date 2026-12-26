"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { analyseGaps, approvedLevels, marketPosts } from "@/lib/engine";
import { log, useStore } from "@/lib/store";
import { SkillBridge } from "../bridge";
import { Ids, ScreenHead, Tag, useI18n } from "../ui";
export function CurriculumScreen() {
  const s = useStore(), { t, n, sk } = useI18n(), posts = useMemo(() => marketPosts(), []);
  const base = useMemo(() => analyseGaps(posts), [posts]), after = useMemo(() => analyseGaps(posts, approvedLevels(s.proposals)), [posts, s.proposals]);
  const [ran, setRan] = useState(false), [view, setView] = useState<"now" | "after" | null>(null);
  const changed = s.proposals.some((p) => p.status === "approved"), r = changed && view !== "now" ? after : base, top = base.rows[0];
  const run = () => { setRan(true); log({ agent: "Gap Analyst", action: "Analyse gaps", ref: "J-01 to J-20", after: `Alignment ${base.alignment}%, top gap ${top.skillId} ${top.gap}`, reason: "R5, R6, R7" }); };
  return <><ScreenHead title={t("Where does our teaching fall short?", "আমাদের পাঠদানে ঘাটতি কোথায়?")} lead={t("20 job posts from the last 90 days against 12 courses.", "গত ৯০ দিনের ২০টি চাকরির পোস্ট বনাম ১২টি কোর্স।")}><button className={`btn ${ran ? "quiet" : ""}`} disabled={!s.ready} onClick={run}>{t("Analyse gaps", "ঘাটতি বিশ্লেষণ")}</button></ScreenHead>
    <div className="stack s40"><div className="cols2">
      <div aria-live="polite">{!ran ? <div className="prompt"><h2>{t("The ranked gaps will appear here", "ঘাটতির তালিকা এখানে দেখা যাবে")}</h2><p>{t("Click Analyse gaps to calculate the alignment index and rank every skill.", "সূচক ও ক্রম দেখতে “ঘাটতি বিশ্লেষণ” চাপুন।")}</p></div> : <div className="stack s24">
        <div className="row" style={{ gap: 24 }}><div className="big">{n(base.alignment)}%</div><div className="stack s8"><strong>{t("Alignment index today", "আজকের অ্যালাইনমেন্ট সূচক")}</strong>{changed && <Tag tone="green">{t(`Projected ${after.alignment}% after approved changes`, `অনুমোদিত পরিবর্তনের পর ${n(after.alignment)}%`)}</Tag>}<Ids ids={["R5", "R6"]} /></div></div>
        <div className="stack s8"><Tag tone="coral">{t("Largest gap", "সবচেয়ে বড় ঘাটতি")}</Tag><h2>{n(1)}. {sk(top.skillId)}</h2><p>{t(`${top.posts} of ${base.total} posts, taught in ${top.courses.length} courses, gap ${top.gap}`, `${n(base.total)}টির মধ্যে ${n(top.posts)}টি পোস্ট, ${n(top.courses.length)}টি কোর্সে শেখানো হয়, ঘাটতি ${n(top.gap)}`)}</p><div><Link className="btn" href="/app/review?p=P-01">{t("Open proposal P-01", "প্রস্তাব P-01 খুলুন")}</Link></div></div>
        <div className="tablewrap"><table><caption>{t("All skills, largest gap first", "সব দক্ষতা, বড় ঘাটতি আগে")}</caption><thead><tr><th>{t("Skill", "দক্ষতা")}</th><th className="r">{t("Posts", "পোস্ট")}</th><th className="r">{t("Taught level", "শেখানোর স্তর")}</th><th>{t("Courses", "কোর্স")}</th><th className="r">{t("Gap index", "ঘাটতি সূচক")}</th></tr></thead><tbody>{base.rows.map((x) => <tr key={x.skillId}><td><strong>{sk(x.skillId)}</strong></td><td className="r">{n(x.posts)}</td><td className="r">{n(x.taught)}</td><td className="small">{x.courses.join(", ") || t("None", "নেই")}</td><td className="r">{n(x.gap)}</td></tr>)}</tbody></table></div></div>}</div>
      <div className="stack">{changed && <div className="seg" style={{ justifySelf: "start" }} role="group" aria-label="Bridge view"><button aria-pressed={view === "now"} onClick={() => setView("now")}>{t("Today", "আজ")}</button><button aria-pressed={view !== "now"} onClick={() => setView("after")}>{t("After approved changes", "অনুমোদনের পর")}</button></div>}<SkillBridge report={r} /><p className="small muted">{t("Thicker line: more posts ask for it. Broken line: we do not teach it to level 2.", "মোটা রেখা: বেশি পোস্ট চায়। ভাঙা রেখা: স্তর ২ পর্যন্ত শেখানো হয় না।")}</p></div></div></div></>;
}
