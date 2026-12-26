"use client";
import { useState } from "react";
import type { GapReport } from "@/lib/engine";
import { Ids, Tag, useI18n } from "./ui";
/** The Skill Bridge: joined deck = taught, broken deck = gap. Thickness = demand. */
export function SkillBridge({ report, detail = true }: { report: GapReport; detail?: boolean }) {
  const { t, n, sk } = useI18n(), [sel, setSel] = useState("powerbi");
  const r = report.rows.find((x) => x.skillId === sel) ?? report.rows[0];
  const word = (l: number) => (l >= 2 ? t("Taught", "শেখানো হয়") : l === 1 ? t("Partly taught", "আংশিক শেখানো হয়") : t("Not taught", "শেখানো হয় না"));
  return <div className="bridge">
    <div className="bhead"><span>{t("What employers ask", "নিয়োগদাতা যা চান")}</span><i /><span>{t("What we teach", "আমরা যা শেখাই")}</span></div>
    {report.rows.map((x) => {
      const w = 3 + x.posts * 0.75, len = x.gap === 0 ? 100 : x.taught === 1 ? 74 : 50, on = x.skillId === r.skillId;
      return <button key={x.skillId} className="deck" aria-pressed={on} onMouseEnter={() => setSel(x.skillId)} onFocus={() => setSel(x.skillId)} onClick={() => setSel(x.skillId)} aria-label={`${sk(x.skillId)}: ${x.posts} of ${report.total} posts, ${word(x.taught)}, gap ${x.gap}`}>
        <span className="l">{sk(x.skillId)}<small className="num">{n(x.posts)} {t("posts", "পোস্ট")}</small></span>
        <svg className="span" aria-hidden="true">
          {len < 100 && <line x1={`${len + 7}%`} x2="100%" y1="50%" y2="50%" stroke="#9FB0C5" strokeWidth="2" strokeDasharray="3 7" />}
          <line className="dk" x1="0" x2="100%" y1="50%" y2="50%" strokeWidth={w} pathLength={100} strokeDasharray={`${len} 200`} />
          {len < 100 && <svg x={`${len}%`} y="50%" overflow="visible"><path d={`M-3 ${-w / 2 - 5}l5 ${w / 4 + 3}l-5 ${w / 4 + 2}l5 ${w / 4 + 3}l-5 ${w / 4 + 2}`} fill="none" stroke="#C8432B" strokeWidth="4" strokeLinejoin="round" /></svg>}
        </svg>
        <span className="rr">{x.gap === 0 ? <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" /></svg> : <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M1 8h4M11 8h4" /></svg>}{word(x.taught)}</span>
      </button>;
    })}
    {detail && r && <div className="bdetail stack s8" aria-live="polite">
      <div className="row"><strong>{sk(r.skillId)}</strong>{r.gap > 0 ? <Tag tone="coral">{t("Gap", "ঘাটতি")} {n(r.gap)}</Tag> : <Tag tone="ink" icon="check">{t("Joined, gap 0", "সংযুক্ত, ঘাটতি ০")}</Tag>}<span className="small muted num">{n(r.posts)} {t("of", "/")} {n(report.total)} {t("posts, taught level", "পোস্ট, শেখানোর স্তর")} {n(r.taught)} {t("of 2", "/ ২")}</span></div>
      <Ids ids={r.postIds.slice(0, 8)} />{r.postIds.length > 8 && <span className="small muted">{t(`and ${r.postIds.length - 8} more posts`, `আরও ${n(r.postIds.length - 8)}টি পোস্ট`)}</span>}
    </div>}
  </div>;
}
