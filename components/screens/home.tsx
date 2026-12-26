"use client";
import Link from "next/link";
import { useMemo } from "react";
import { analyseGaps, approvedLevels, marketPosts } from "@/lib/engine";
import { useStore } from "@/lib/store";
import { ScreenHead, useI18n } from "../ui";
export function HomeScreen() {
  const s = useStore(), { t, n, sk } = useI18n();
  const r = useMemo(() => analyseGaps(marketPosts(), approvedLevels(s.proposals)), [s.proposals]);
  const wait = s.proposals.filter((p) => p.status === "pending").length;
  return <><ScreenHead title={t("Where do you want to start?", "কোথা থেকে শুরু করবেন?")} lead={t("Pick a journey. Each one takes under a minute.", "একটি পথ বেছে নিন। প্রতিটিতে এক মিনিটের কম লাগে।")} />
    <div className="stack s40"><div className="cols2" style={{ gap: 24 }}>
      <Link className="choice" href="/app/match?role=student"><span className="small muted">{t("Student", "শিক্ষার্থী")}</span><h2>{t("Check my match for a job", "চাকরির সঙ্গে আমার ম্যাচ দেখি")}</h2><p>{t("See your score, what is missing, and a 4-week plan.", "স্কোর, ঘাটতি ও ৪ সপ্তাহের পরিকল্পনা দেখুন।")}</p></Link>
      <Link className="choice" href="/app/curriculum?role=head"><span className="small muted">{t("Department head", "বিভাগীয় প্রধান")}</span><h2>{t("Find and close curriculum gaps", "কারিকুলামের ঘাটতি খুঁজে পূরণ করি")}</h2><p>{t("Compare 20 job posts with 12 courses, then decide on a change.", "২০টি পোস্ট ও ১২টি কোর্স তুলনা করে সিদ্ধান্ত নিন।")}</p></Link></div>
      <section className="stack"><h2>{t("Today’s numbers", "আজকের তিনটি সংখ্যা")}</h2><hr className="rule" /><div className="cols3">
        <div><div className="figure">{n(r.alignment)}%</div><p>{t("Curriculum alignment index", "কারিকুলাম অ্যালাইনমেন্ট সূচক")}</p></div>
        <div><div className="figure">{sk(r.rows[0].skillId)}</div><p>{t("Top gap, index", "সবচেয়ে বড় ঘাটতি, সূচক")} {n(r.rows[0].gap)}</p></div>
        <div><div className="figure">{n(wait)}</div><p>{t("Proposals waiting for a decision", "সিদ্ধান্তের অপেক্ষায় প্রস্তাব")}</p></div></div></section></div></>;
}
