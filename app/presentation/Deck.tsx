"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES: { h: string; b: string; links: [string, string][] }[] = [
  { h: "See the gap between class and career", b: "Teach what the job market asks for, and prove it. Sample data only.", links: [["/app/match?role=student", "Open the student match"]] },
  { h: "Rima's match is 58%. Power BI takes it to 83%", b: "Proven skills score points. Claimed skills without evidence count as zero (R3).", links: [["/app/match?role=student", "Simulate Power BI"]] },
  { h: "Twenty job posts, one gap map", b: "Gap index = demand share x (2 - taught level) / 2 (R6). Code does the maths.", links: [["/app/curriculum?role=head", "Open the curriculum"]] },
  { h: "The Job Reader reads, a person decides", b: "Every quote must be an exact part of the post. Low confidence goes to review.", links: [["/app/jobs?role=head", "Open the job posts"]] },
  { h: "A department head approves the change", b: "A proposal stays pending until a head approves or rejects it with a reason.", links: [["/app/review?role=head", "Open the review queue"]] },
  { h: "Every step leaves an audit event", b: "Admin controls and agent actions are logged with role, mode, before and after.", links: [["/admin?role=admin", "Open admin"], ["/audit", "Open the audit log"]] },
];

export default function Deck() {
  const [i, setI] = useState(0);
  const last = SLIDES.length - 1;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => Math.min(v + 1, last));
      if (e.key === "ArrowLeft") setI((v) => Math.max(v - 1, 0));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [last]);
  const s = SLIDES[i];
  return (
    <div style={{ minHeight: "100dvh", background: "#0C1B33", color: "#FFFFFF", display: "flex", flexDirection: "column", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <Link href="/" style={{ color: "#FFFFFF", minHeight: 44, display: "inline-flex", alignItems: "center" }}>Back to home</Link>
        <p aria-live="polite" style={{ margin: 0 }}>Slide {i + 1} of {SLIDES.length}</p>
      </div>
      <section aria-label={`Slide ${i + 1}`} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24, maxWidth: 960, margin: "0 auto", width: "100%" }}>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", lineHeight: 1.15, margin: 0 }}>{s.h}</h1>
        <p style={{ fontSize: "clamp(18px, 2.2vw, 24px)", margin: 0, maxWidth: "68ch", color: "#C9D5E5" }}>{s.b}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {s.links.map(([href, label]) => (
            <Link key={href} href={href} style={{ color: "#FFFFFF", background: "#1F4FD8", borderRadius: 10, padding: "12px 20px", minHeight: 44, display: "inline-flex", alignItems: "center", textDecoration: "none", fontWeight: 600 }}>{label}</Link>
          ))}
        </div>
      </section>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <button className="btn quiet" onClick={() => setI((v) => Math.max(v - 1, 0))} disabled={i === 0}>Previous</button>
        <button className="btn quiet" onClick={() => setI((v) => Math.min(v + 1, last))} disabled={i === last}>Next</button>
      </div>
      <p className="sr" style={{ position: "static" }}>Use the left and right arrow keys to move between slides.</p>
    </div>
  );
}
