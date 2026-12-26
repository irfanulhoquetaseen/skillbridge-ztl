"use client";
import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { select } from "@/lib/store";
import { PageHead, PublicShell, Tag, useI18n } from "../ui";
export function Features() {
  const { t, n, bn } = useI18n();
  return <PublicShell><div className="wrap page"><PageHead title={t("10 features you can try now", "১০টি ফিচার এখনই ব্যবহার করুন")} lead={t("Each button opens the right screen with the sample selected. One more click shows the result.", "প্রতিটি বোতাম সঠিক পর্দা খোলে। আর এক ক্লিকে ফল দেখা যায়।")} />
    <div className="stack">{FEATURES.map((f) => <article className="feat" key={f.id} id={f.id}><span className="n">{bn ? n(f.id.slice(1)) : f.id}</span><div className="stack s8"><div className="row"><h2>{t(f.en, f.bn)}</h2>{f.built ? <Tag tone="green">{t("Built", "তৈরি")}</Tag> : <Tag tone="amber">{t("Not built", "তৈরি হয়নি")}</Tag>}</div><p><strong>{t("Do:", "করুন:")}</strong> {f.do}</p><p className="muted"><strong>{t("See:", "দেখবেন:")}</strong> {f.see}</p>{f.note && <p className="note">{f.note}</p>}</div><Link className="btn lg" href={f.href} onClick={() => select({ student: "S-01", job: "J-01" })} aria-label={`Try it: ${f.en}`}>{t("Try it", "ব্যবহার করুন")}</Link></article>)}</div></div></PublicShell>;
}
