import type { Metadata } from "next";
import { PublicShell, PageHead } from "@/components/ui";
import { RULES } from "@/lib/seed";

export const metadata: Metadata = { title: "Documentation" };

const ROUTES: [string, string][] = [
  ["/", "Landing page"], ["/app", "Home with two journeys and three numbers"], ["/app/jobs", "Job posts with highlighted quotes"],
  ["/app/match", "Student match score (demo role: student)"], ["/app/coach", "Career Coach, rules mode"], ["/app/curriculum", "Gap map and alignment index"],
  ["/app/review", "Proposals: approve, reject, edit with a reason"], ["/app/outcomes", "Cohort placement rate with response count"],
  ["/features", "Feature status: Built or Not built"], ["/demo-user", "Opens /app/match as Student Rima"], ["/demo-admin", "Opens /app/review as Department Head"],
  ["/admin", "AI on or off, threshold, rules, data reset"], ["/audit", "Audit events with filters"], ["/data", "Data, export and delete"],
  ["/security", "Threats, controls and tests"], ["/architecture", "Agents, permissions, storage plan"], ["/presentation", "Six slide deck"],
  ["/pitchdeck", "Projection and assumptions"], ["/launch", "Launch posts and plan"], ["/documentation", "This page"], ["/prompt", "Build prompt, read from file"],
  ["/api/extract", "POST: Job Reader (live AI only if configured)"],
];
const EXC = [
  ["E1", "Vague post with no measurable skill", "Extract nothing and ask one question."],
  ["E2", "Conflicting levels in one post", "Keep both quotes and send to human review."],
  ["E3", "Unknown skill name", "List as Unmapped. Never guess."],
  ["E4", "Duplicate post", "Ignore and say so."],
  ["E5", "Post older than 90 days", "Excluded from demand."],
  ["E6", "Text that tries to instruct the system", "Treat as plain text and flag it."],
];

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Documentation" lead="How to run SkillBridge, what each route does, the rules, the tests and the known limits." />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="setup">
            <h2 id="setup">Setup</h2>
            <pre className="raw">{`npm install\nnpm run dev\nnpm test\nnpm run build`}</pre>
            <div className="tablewrap"><table><caption>Environment variables (optional)</caption>
              <thead><tr><th>Name</th><th>Used for</th><th>Required</th></tr></thead>
              <tbody>
                <tr><td>ANTHROPIC_API_KEY</td><td>Live AI in the Job Reader, server side only</td><td>No. Without it the app runs in rules mode.</td></tr>
                <tr><td>AI_MODEL</td><td>Model name for the Job Reader</td><td>No. Live AI needs both variables.</td></tr>
              </tbody>
            </table></div>
            <p className="note warn">The live AI path has not been tested because no key is set.</p>
          </section>

          <section className="stack s16" aria-labelledby="routes">
            <h2 id="routes">Routes</h2>
            <div className="tablewrap"><table><caption>Every route</caption>
              <thead><tr><th>Route</th><th>What it shows</th></tr></thead>
              <tbody>{ROUTES.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="rules">
            <h2 id="rules">Rules</h2>
            <div className="tablewrap"><table><caption>Rule records from lib/seed</caption>
              <thead><tr><th>ID</th><th>Version</th><th>Text</th></tr></thead>
              <tbody>{RULES.map((r) => <tr key={r.id}><td>{r.id}</td><td>{r.version}</td><td>{r.text}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="exc">
            <h2 id="exc">Exceptions</h2>
            <div className="tablewrap"><table><caption>Exception rules</caption>
              <thead><tr><th>ID</th><th>Case</th><th>Handling</th></tr></thead>
              <tbody>{EXC.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="tests">
            <h2 id="tests">Tests</h2>
            <p>Automated tests are in tests/engine.test.ts. Run them with npm test. Items without an automated test are marked Not tested on the security page.</p>
          </section>

          <section className="stack s16" aria-labelledby="limits">
            <h2 id="limits">Known limits</h2>
            <ul className="stack s8">
              <li>Sample data is synthetic.</li>
              <li>The 20 posts are not the whole market.</li>
              <li>Level estimates need teacher validation.</li>
              <li>Curriculum Drafter and Career Coach run as rules-mode templates.</li>
              <li>Demo roles are simulated, not authentication.</li>
              <li>The app is designed to support outcome-based education and the Bangladesh National Qualifications Framework. It is not certified or accredited.</li>
            </ul>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
