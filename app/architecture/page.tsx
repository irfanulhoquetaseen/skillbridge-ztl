import type { Metadata } from "next";
import { PublicShell, PageHead } from "@/components/ui";
import { can } from "@/lib/engine";
import type { Action } from "@/lib/engine";
import type { Role } from "@/lib/domain";

export const metadata: Metadata = { title: "Architecture" };

const BOXES = [
  { x: 10, t: "A Job Reader", k: "Model", stroke: "#10233F" },
  { x: 180, t: "E Checker", k: "Code", stroke: "#10233F" },
  { x: 350, t: "B Gap Analyst", k: "Code", stroke: "#10233F" },
  { x: 520, t: "C Curriculum Drafter", k: "Template today", stroke: "#10233F" },
  { x: 690, t: "E Checker", k: "Code", stroke: "#10233F" },
  { x: 860, t: "Human review", k: "Person", stroke: "#1F4FD8" },
];
const W = 150, H = 60, Y = 40;

const ACTIONS: [Action, string][] = [
  ["view-match", "View match"], ["simulate", "Simulate"], ["ask-coach", "Ask coach"],
  ["review-proposal", "Approve or reject"], ["draft-proposal", "Draft proposal"], ["admin", "Admin controls"],
];
const ROLES: [Role, string][] = [["student", "Student"], ["head", "Department head"], ["admin", "Admin"]];

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Architecture" lead="How the agents, checks and people fit together, what runs today, and the production plan." />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="flow">
            <h2 id="flow">Agent order</h2>
            <p className="small muted">Order: A, then E, then B, then C, then E, then human review. D always passes through E.</p>
            <div className="tablewrap">
              <svg width="1010" height="200" viewBox="0 0 1010 200" role="img" aria-label="Flow: Job Reader to Checker to Gap Analyst to Curriculum Drafter to Checker to human review. Career Coach passes through Checker.">
                <defs>
                  <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="#10233F" /></marker>
                </defs>
                {BOXES.map((b, i) => (
                  <g key={i}>
                    <rect x={b.x} y={Y} width={W} height={H} rx="10" fill="#FFFFFF" stroke={b.stroke} strokeWidth="2" />
                    <text x={b.x + W / 2} y={Y + 26} textAnchor="middle" fontSize="14" fontWeight="600" fill="#10233F">{b.t}</text>
                    <text x={b.x + W / 2} y={Y + 46} textAnchor="middle" fontSize="14" fill="#4A5B73">{b.k}</text>
                  </g>
                ))}
                {BOXES.slice(0, -1).map((b, i) => (
                  <line key={"l" + i} x1={b.x + W} y1={Y + H / 2} x2={BOXES[i + 1].x} y2={Y + H / 2} stroke="#10233F" strokeWidth="2" markerEnd="url(#arr)" />
                ))}
                <rect x="180" y="130" width={W} height={H} rx="10" fill="#FFFFFF" stroke="#10233F" strokeWidth="2" />
                <text x="255" y="156" textAnchor="middle" fontSize="14" fontWeight="600" fill="#10233F">D Career Coach</text>
                <text x="255" y="176" textAnchor="middle" fontSize="14" fill="#4A5B73">Template today</text>
                <line x1="255" y1="130" x2="255" y2="104" stroke="#10233F" strokeWidth="2" markerEnd="url(#arr)" />
                <text x="345" y="158" fontSize="14" fill="#4A5B73">Every answer passes E</text>
              </svg>
            </div>
            <p className="small muted">Code calculates every number. A person approves every course change.</p>
          </section>

          <section className="stack s16" aria-labelledby="perm">
            <h2 id="perm">Permissions</h2>
            <div className="tablewrap"><table><caption>What each simulated role can do (from the code)</caption>
              <thead><tr><th>Action</th>{ROLES.map(([r, l]) => <th key={r}>{l}</th>)}</tr></thead>
              <tbody>{ACTIONS.map(([a, l]) => <tr key={a}><td>{l}</td>{ROLES.map(([r]) => <td key={r}>{can(r, a) ? "Yes" : "No"}</td>)}</tr>)}</tbody>
            </table></div>
            <p className="small muted">Roles are simulated in the browser. See the security page.</p>
          </section>

          <section className="stack s16" aria-labelledby="fallback">
            <h2 id="fallback">Fallback</h2>
            <p>If there is no key, a call takes over 8 seconds, fails, or returns invalid output twice, the app uses the rule-based reader and shows Rules mode. Rules output is never labelled as live AI.</p>
            <p className="note warn">Curriculum Drafter and Career Coach currently run as deterministic rules-mode templates in the browser. Gap Analyst and Checker are code. Only the Job Reader can call a live model.</p>
          </section>

          <section className="stack s16" aria-labelledby="storage">
            <h2 id="storage">Storage today and production plan</h2>
            <div className="tablewrap"><table><caption>Where data lives</caption>
              <thead><tr><th>Stage</th><th>Where data lives</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td>Today</td><td>This browser, local storage, 30 day retention</td><td>Built</td></tr>
                <tr><td>Step 1</td><td>One region, server database</td><td>Planned</td></tr>
                <tr><td>Step 2</td><td>National hosting with an offline queue</td><td>Planned</td></tr>
                <tr><td>Step 3</td><td>One data region per country</td><td>Planned</td></tr>
              </tbody>
            </table></div>
            <p className="small muted">The plan is not built. Each country needs its own skill dictionary and level mapping.</p>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
