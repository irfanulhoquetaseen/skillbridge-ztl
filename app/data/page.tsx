import type { Metadata } from "next";
import { PublicShell, PageHead } from "@/components/ui";
import { COURSES, RAW_POSTS, SKILLS, STUDENTS } from "@/lib/seed";
import DataActions from "./DataActions";

export const metadata: Metadata = { title: "Data and privacy" };

const MODEL = [
  ["JobPost", "Post id, title, employer, text, posted date, set (market or test)", "Seed sample, or a pasted post"],
  ["Skill", "Id, English and Bangla name, aliases", "Skill dictionary (R4)"],
  ["PostSkill", "Skill id, level 0 to 3, weight 1 to 3, exact quote", "Job Reader, then Checker"],
  ["Student", "Id, name, programme, skills", "Sample student"],
  ["StudentSkill", "Skill id, level, evidence (or none)", "Sample student, course result"],
  ["Course and CLO", "Course code, title, learning outcomes with skill and level", "Sample courses"],
  ["Proposal", "Id, course, skill, weeks, text, status, reviewer, reason", "Curriculum Drafter, then a person"],
  ["AuditEvent", "Time, role, agent, action, reference, before, after, reason, mode", "Every action in the store"],
  ["Rule", "Id, text, version", "Rules list (R1 to R10)"],
];

const LINEAGE = [
  ["Post skill level", "Job post text", "Job Reader, checked by the Checker", "Job and match screens"],
  ["Post weight", "Wording (R1)", "Code, from the Job Reader", "Score and gap"],
  ["Student level", "Course result, project or certificate", "Sample data; no evidence means level 0 (R3)", "Match screen"],
  ["Demand share", "Distinct posts in 90 days (R5)", "Gap Analyst (code)", "Curriculum screen"],
  ["Gap index", "Demand share and taught level (R6)", "Gap Analyst (code)", "Curriculum screen"],
  ["Proposal status", "Department head decision", "Store, with reason and audit event", "Review and outcomes"],
];

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Data and privacy" lead="What is stored, where, for how long, and how to export or delete it. All data here is synthetic." />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="model">
            <h2 id="model">Data model</h2>
            <div className="tablewrap"><table><caption>Records kept by the app</caption>
              <thead><tr><th>Record</th><th>Fields</th><th>Source</th></tr></thead>
              <tbody>{MODEL.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="lineage">
            <h2 id="lineage">Field lineage</h2>
            <div className="tablewrap"><table><caption>Where key fields come from</caption>
              <thead><tr><th>Field</th><th>Source</th><th>Transform</th><th>Shown on</th></tr></thead>
              <tbody>{LINEAGE.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="samples">
            <h2 id="samples">Sample records</h2>
            <p className="small muted">First records from the seed file. Post text is not shown here.</p>
            <div className="tablewrap"><table><caption>Sample job posts</caption>
              <thead><tr><th>Id</th><th>Title</th><th>Employer</th><th>Days ago</th><th>Set</th></tr></thead>
              <tbody>{RAW_POSTS.slice(0, 3).map((p) => <tr key={p.id}><td>{p.id}</td><td>{p.title}</td><td>{p.employer}</td><td className="num">{p.daysAgo}</td><td>{p.set}</td></tr>)}</tbody>
            </table></div>
            <div className="tablewrap"><table><caption>Sample skills, student and course</caption>
              <thead><tr><th>Record</th><th>Example</th></tr></thead>
              <tbody>
                <tr><td>Skill</td><td>{SKILLS[0].id}: {SKILLS[0].nameEn}</td></tr>
                <tr><td>Student</td><td>{STUDENTS[0].id}, {STUDENTS[0].name}, {STUDENTS[0].skills.length} skills</td></tr>
                <tr><td>Course</td><td>{COURSES[0].code}, {COURSES[0].title}, {COURSES[0].clos.length} outcomes</td></tr>
              </tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="retention">
            <h2 id="retention">Retention and location</h2>
            <p>Data is kept for 30 days in this browser only, under one local storage key. Older events are dropped when the app loads.</p>
            <p className="note warn">With live AI on, the redacted post text is sent to the AI provider. Without a key, nothing leaves this browser.</p>
          </section>

          <section className="stack s16" aria-labelledby="consent">
            <h2 id="consent">Consent notice and your data</h2>
            <p>This demo stores sample data in your browser. Scores guide learning and are not used to reject applicants. Personal details such as gender, age, religion, marital status, photo and home district are never scored (R8).</p>
            <DataActions />
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
