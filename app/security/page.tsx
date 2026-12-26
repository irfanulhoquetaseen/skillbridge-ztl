import type { Metadata } from "next";
import { PublicShell, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Security" };

const THREATS = [
  ["Prompt injection in a job post (E6)", "Post text is data only. Text that tries to give instructions is flagged E6 and never run. The Checker validates all output.", "tests/engine.test.ts (E6)"],
  ["Wrong-role action", "Each action checks the role in the store first (can()). Students cannot approve; agents cannot approve.", "tests/engine.test.ts (roles)"],
  ["Invalid input", "Posts are capped at 2,000 characters. The API route has an 8 KB body limit. The Checker rejects bad shapes.", "Body limit: Manual check. Shape: tests/engine.test.ts"],
  ["Leaked API key", "The key is read only from environment variables on the server and never sent to the browser. .env files are git-ignored.", "Manual check"],
  ["Invented skill", "Only skill ids from the dictionary are accepted. Unknown names are listed as Unmapped (E3), never guessed.", "tests/engine.test.ts (Checker rejects bad output)"],
  ["Repeated approval", "Approval is idempotent: approving an approved proposal changes nothing and writes no second change.", "tests/engine.test.ts (idempotent approval)"],
  ["Personal data in a post", "Protected attributes are removed before scoring and flagged \"Not used in scoring\" (R8).", "tests/engine.test.ts (R8)"],
];

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Security" lead="The seven threats we planned for, the control for each, and the test that checks it." />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="threats">
            <h2 id="threats">Threats, controls and tests</h2>
            <div className="tablewrap"><table><caption>Threat, control and test</caption>
              <thead><tr><th>Threat</th><th>Control</th><th>Test</th></tr></thead>
              <tbody>{THREATS.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
            </table></div>
            <p className="small muted">Items marked Manual check have no automated test. Live AI has not been tested because no key is set.</p>
          </section>

          <section className="stack s16" aria-labelledby="roles">
            <h2 id="roles">Demo roles are simulated</h2>
            <p className="note warn">Demo roles are simulated in this browser. They are not real authentication. Anyone can switch role.</p>
          </section>

          <section className="stack s16" aria-labelledby="prod">
            <h2 id="prod">What production adds</h2>
            <ul className="stack s8">
              <li>University sign-in and server-side roles</li>
              <li>Encryption in transit and at rest</li>
              <li>Tenant separation between universities</li>
              <li>Rate limits per account, not only per visitor</li>
              <li>Backups and tested restore</li>
            </ul>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
