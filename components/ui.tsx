"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { endTour, resetDemo, setLang, setRole, useStore } from "@/lib/store";
import type { Role } from "@/lib/domain";
import { skill } from "@/lib/seed";

export function useI18n() {
  const { lang } = useStore(), bn = lang === "bn";
  return {
    bn, lang,
    t: (en: string, b: string) => (bn ? b : en),
    n: (v: number | string) => (bn ? String(v).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) : String(v)),
    sk: (id: string) => { const s = skill(id); return s ? (bn ? s.nameBn : s.nameEn) : id; },
  };
}
const PATHS = { check: "M3 8.5l3.2 3.2L13 5", cross: "M4 4l8 8M12 4l-8 8", warn: "M8 2.5L14.5 14h-13zM8 6.5v3.5M8 12v.2", dot: "M8 4v5M8 11.8v.2" };
export function Tag({ tone = "ink", icon, children }: { tone?: "green" | "coral" | "amber" | "ink" | "muted"; icon?: keyof typeof PATHS; children: ReactNode }) {
  const i = icon ?? (tone === "green" ? "check" : tone === "coral" ? "cross" : tone === "amber" ? "warn" : undefined);
  return <span className={`tag ${tone}`}>{i && <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[i]} /></svg>}{children}</span>;
}
export const Ids = ({ ids }: { ids: string[] }) => <span className="ids">{ids.map((i) => <span className="id" key={i}>{i}</span>)}</span>;
export function LogoMark() { return <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true"><path d="M0 3h8v20H0zM20 3h8v20h-8z" fill="currentColor" /><path d="M5 9h18" stroke="#1F4FD8" strokeWidth="4" /></svg>; }
export function Logo() { return <Link href="/" className="logo"><LogoMark />SkillBridge</Link>; }
export function LangSwitch() {
  const { lang } = useStore();
  return <div className="seg" role="group" aria-label="Language"><button aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button><button lang="bn" aria-pressed={lang === "bn"} onClick={() => setLang("bn")}>বাংলা</button></div>;
}
function closeMenus(e: React.MouseEvent<HTMLElement>) { const d = (e.target as HTMLElement).closest("a")?.closest("details"); if (d) d.open = false; }

const MENUS: [string, string, [string, string, string][]][] = [
  ["Product", "পণ্য", [["/features", "10 features", "১০টি ফিচার"], ["/app", "Open the app", "অ্যাপ খুলুন"], ["/demo-user", "Student demo", "শিক্ষার্থী ডেমো"], ["/demo-admin", "Department demo", "বিভাগ ডেমো"], ["/presentation", "Presentation", "প্রেজেন্টেশন"], ["/documentation", "Documentation", "ডকুমেন্টেশন"]]],
  ["Governance", "নীতিমালা", [["/security", "Security", "নিরাপত্তা"], ["/data", "Data and privacy", "ডেটা ও গোপনীয়তা"], ["/architecture", "Architecture", "আর্কিটেকচার"], ["/audit", "Audit log", "অডিট লগ"], ["/admin", "Admin", "অ্যাডমিন"]]],
  ["Business", "ব্যবসা", [["/pitchdeck", "Pitch deck", "পিচ ডেক"], ["/launch", "Launch plan", "লঞ্চ পরিকল্পনা"], ["/prompt", "Build prompt", "বিল্ড প্রম্পট"]]],
];
/** Shell for public pages: header, main, footer. */
export function PublicShell({ children }: { children: ReactNode }) {
  const { t, bn, lang } = useI18n();
  return <div className={bn ? "bn" : ""} lang={lang}>
    <a className="skip" href="#main">Skip to content</a>
    <header className="top"><div className="wrap"><Logo />
      <nav className="row" style={{ gap: 0 }} aria-label="Main" onClick={closeMenus}>{MENUS.map(([en, b, links]) => <details className="menu" name="menu" key={en}><summary>{t(en, b)}<svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg></summary><ul>{links.map(([h, e, x]) => <li key={h}><Link href={h}>{t(e, x)}</Link></li>)}</ul></details>)}</nav>
      <div className="end"><LangSwitch /></div></div></header>
    <main id="main">{children}</main>
    <footer className="foot"><div className="wrap stack s24"><div className="cols3">{MENUS.map(([en, b, links]) => <div key={en}><h2>{t(en, b)}</h2><ul>{links.map(([h, e, x]) => <li key={h}><Link href={h}>{t(e, x)}</Link></li>)}</ul></div>)}</div>
      <p className="small muted">{t("Synthetic sample data. Scores guide learning and must not be used to reject applicants.", "নমুনা ডেটা কৃত্রিম। স্কোর শেখার জন্য, আবেদনকারী বাদ দেওয়ার জন্য নয়।")}</p></div></footer>
  </div>;
}
/** Title block for public pages. */
export const PageHead = ({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) => <div className="stack" style={{ marginBottom: 40 }}><h1>{title}</h1><p className="muted">{lead}</p>{children}</div>;

const NAV: [string, string, [string, string, string][]][] = [
  ["Student", "শিক্ষার্থী", [["/app/match", "Match", "ম্যাচ"], ["/app/coach", "Coach", "কোচ"]]],
  ["Department", "বিভাগ", [["/app/jobs", "Jobs", "চাকরি"], ["/app/curriculum", "Curriculum", "কারিকুলাম"], ["/app/review", "Review", "পর্যালোচনা"], ["/app/outcomes", "Outcomes", "ফলাফল"]]],
  ["Control", "নিয়ন্ত্রণ", [["/admin", "Admin", "অ্যাডমিন"], ["/audit", "Audit", "অডিট"]]],
];
const ROLES: [Role, string, string][] = [["student", "Student", "শিক্ষার্থী"], ["head", "Department head", "বিভাগীয় প্রধান"], ["admin", "Admin", "অ্যাডমিন"]];
const TOUR: [string, string, string][] = [["/app/match", "See Rima’s match for one job.", "একটি চাকরির জন্য রিমার ম্যাচ দেখুন।"], ["/app/match", "Simulate learning Power BI and watch the score move.", "পাওয়ার বিআই শেখার প্রভাব দেখুন।"], ["/app/curriculum", "See the same gap across 20 job posts.", "২০টি চাকরির পোস্টে একই ঘাটতি দেখুন।"], ["/app/review", "Approve the course change that closes it.", "ঘাটতি পূরণের কোর্স পরিবর্তন অনুমোদন করুন।"]];
export function AppShell({ children }: { children: ReactNode }) {
  const s = useStore(), { t, n, bn, lang } = useI18n(), path = usePathname(), [step, setStep] = useState(0);
  useEffect(() => {
    if (!s.ready) return;
    const q = new URLSearchParams(location.search).get("role");
    if (q === "student" || q === "head" || q === "admin") { setRole(q); history.replaceState(null, "", location.pathname + location.search.replace(/([?&])role=\w+&?/, "$1").replace(/[?&]$/, "")); }
    else if (!s.roleChosen) setRole(path === "/admin" ? "admin" : /review|curriculum|jobs|outcomes/.test(path) ? "head" : "student", false);
  }, [s.ready, path]); // eslint-disable-line
  const link = ([h, e, b]: [string, string, string]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t(e, b)}</Link>;
  const rules = !s.aiOn || !s.live;
  return <div className={`app ${bn ? "bn" : ""}`} lang={lang}>
    <a className="skip" href="#main">Skip to content</a>
    <aside className="side"><Logo /><nav aria-label="App"><Link href="/app" aria-current={path === "/app" ? "page" : undefined} style={{ marginTop: 16 }}>{t("Home", "হোম")}</Link>{NAV.map(([e, b, ls]) => <div key={e}><h2>{t(e, b)}</h2>{ls.map(link)}</div>)}<h2>{t("Site", "সাইট")}</h2><Link href="/features">{t("10 features", "১০টি ফিচার")}</Link></nav></aside>
    <div style={{ minWidth: 0 }}>
      <header className="appbar">
        <label className="row small" style={{ gap: 8 }}><strong>{t("Demo role", "ডেমো ভূমিকা")}</strong><select value={s.role} onChange={(e) => setRole(e.target.value as Role)}>{ROLES.map(([r, e, b]) => <option key={r} value={r}>{t(e, b)}</option>)}</select></label>
        {s.ready && <Tag tone={rules ? "amber" : "green"} icon={rules ? "dot" : "check"}><span title={!s.aiOn ? "AI assistance is switched off by the admin" : rules ? "No AI key on this server. The rule-based reader is in use." : "The live AI reader is in use"}>{rules ? (s.aiOn ? t("Rules mode", "রুলস মোড") : t("Rules mode: AI is off", "রুলস মোড: এআই বন্ধ")) : t("Live AI", "লাইভ এআই")}</span></Tag>}
        <div className="end"><button className="btn quiet" onClick={() => { resetDemo(); }}>{t("Reset demo", "ডেমো রিসেট")}</button><LangSwitch /></div>
      </header>
      <main id="main" className="appmain">
        {s.ready && !s.tourDone && path.startsWith("/app") && <div className="tour" role="region" aria-label="Tour"><strong className="num">{n(step + 1)} / {n(4)}</strong><Link href={TOUR[step][0]}>{t(TOUR[step][1], TOUR[step][2])}</Link><span className="row" style={{ marginLeft: "auto" }}>{step < 3 && <button className="btn quiet" onClick={() => setStep(step + 1)}>{t("Next step", "পরের ধাপ")}</button>}<button className="btn quiet" onClick={endTour}>{t("Close tour", "ট্যুর বন্ধ")}</button></span></div>}
        {children}
        <p className="small muted" style={{ marginTop: 40 }}>{t("Synthetic sample data. No real people or employers.", "কৃত্রিম নমুনা ডেটা। কোনো বাস্তব ব্যক্তি বা প্রতিষ্ঠান নেই।")}</p>
      </main>
    </div>
    <nav className="bottom" aria-label="App, phone" onClick={closeMenus}>{[NAV[0][2][0], NAV[1][2][0], NAV[1][2][1], NAV[1][2][2]].map(link)}<details><summary>{t("More", "আরও")}</summary><ul><li><Link href="/app">{t("Home", "হোম")}</Link></li>{[NAV[0][2][1], NAV[1][2][3], ...NAV[2][2]].map((x) => <li key={x[0]}>{link(x)}</li>)}<li><Link href="/features">{t("10 features", "১০টি ফিচার")}</Link></li></ul></details></nav>
  </div>;
}
/** Title, one sentence, and controls for an app screen. */
export const ScreenHead = ({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) => <div className="row between" style={{ marginBottom: 24, alignItems: "flex-end" }}><div className="stack s8"><h1>{title}</h1><p className="muted">{lead}</p></div>{children && <div className="row">{children}</div>}</div>;

export function ScoreBar({ points, total }: { points: number; total: number }) {
  return <div className="segs" role="img" aria-label={`${points} of ${total} points`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < Math.floor(points + 1e-9) ? "on" : ""} style={{ ["--d" as string]: i }} />)}</div>;
}
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [s, set] = useState("");
  return <button className="btn quiet" onClick={async () => { try { await navigator.clipboard.writeText(text); set("Copied"); } catch { set("Copy failed. Select the text instead."); } setTimeout(() => set(""), 2500); }}><span aria-live="polite">{s || label}</span></button>;
}
