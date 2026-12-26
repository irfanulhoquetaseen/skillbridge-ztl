"use client";
import { useState } from "react";
import { placementRate } from "@/lib/engine";
import { COHORTS } from "@/lib/seed";
import { log, useStore } from "@/lib/store";
import { Ids, ScreenHead, useI18n } from "../ui";
export function OutcomesScreen() {
  const s = useStore(), { t, n } = useI18n(), [on, setOn] = useState(false), rates = COHORTS.map(placementRate), d = rates[1] - rates[0];
  const name = (i: number) => t(COHORTS[i].name, i ? "২০২৫ ব্যাচ" : "২০২৪ ব্যাচ");
  return <><ScreenHead title={t("Did graduates find relevant work?", "স্নাতকেরা কি প্রাসঙ্গিক কাজ পেয়েছেন?")} lead={t("Placement rate within 6 months, from graduates who answered the survey.", "জরিপে উত্তরদাতাদের মধ্যে ৬ মাসে চাকরি পাওয়ার হার।")}><button className={`btn ${on ? "quiet" : ""}`} disabled={!s.ready} onClick={() => { setOn(true); log({ agent: "Gap Analyst", action: "Compare cohorts", ref: "C-24 C-25", after: `${rates[0]}% and ${rates[1]}%`, reason: "R9" }); }}>{t("Compare cohorts", "ব্যাচ তুলনা করুন")}</button></ScreenHead>
    <div aria-live="polite">{!on ? <div className="prompt"><h2>{t("Two cohorts are ready to compare", "দুটি ব্যাচ তুলনার জন্য প্রস্তুত")}</h2><p>{t("Click Compare cohorts to see both rates with their response counts.", "উত্তরদাতার সংখ্যাসহ হার দেখতে “ব্যাচ তুলনা করুন” চাপুন।")}</p></div> :
      <div className="cols2"><div className="stack s24">{COHORTS.map((c, i) => <div key={c.id} className="stack s8"><div className="row between"><h2>{name(i)}</h2><span className="figure">{n(rates[i])}%</span></div><svg width="100%" height="20" role="img" aria-label={`${c.name}: ${rates[i]}%`}><rect width="100%" height="20" fill="#D5DEE9" rx="4" /><rect width={`${rates[i]}%`} height="20" fill="#1F4FD8" rx="4" /></svg><p>{t(`${rates[i]}% (${c.placed} of ${c.responses})`, `${n(rates[i])}% (${n(c.responses)} জনের মধ্যে ${n(c.placed)})`)}</p></div>)}</div>
        <div className="stack s24"><div><div className="big">{n(d)}</div><p><strong>{t("points higher in 2025", "পয়েন্ট বেশি ২০২৫ সালে")}</strong></p></div><p className="note warn">{t("This does not prove cause", "এটি কারণ প্রমাণ করে না")}. {t("Other things also changed between the two years.", "দুই বছরের মধ্যে অন্য বিষয়ও বদলেছে।")}</p><div className="tablewrap"><table><thead><tr><th>{t("Cohort", "ব্যাচ")}</th><th className="r">{t("Graduates", "স্নাতক")}</th><th className="r">{t("Answered", "উত্তর দিয়েছেন")}</th><th className="r">{t("Placed", "চাকরি পেয়েছেন")}</th></tr></thead><tbody>{COHORTS.map((c, i) => <tr key={c.id}><td>{name(i)}</td><td className="r">{n(c.graduates)}</td><td className="r">{n(c.responses)}</td><td className="r">{n(c.placed)}</td></tr>)}</tbody></table></div><Ids ids={["R9"]} /></div></div>}</div></>;
}
