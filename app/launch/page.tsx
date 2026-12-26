import type { Metadata } from "next";
import { PublicShell, PageHead, CopyButton } from "@/components/ui";

export const metadata: Metadata = { title: "Launch plan" };

const MESSAGE = "Teach what the job market asks for, and prove it.";
const BN_POST = "চাকরির বাজার যা চায়, তা শেখান, আর প্রমাণ করুন।\n\nSkillBridge চাকরির পোস্টের দক্ষতা আর কোর্সের শেখার ফল পাশাপাশি দেখায়। বিভাগীয় প্রধান কোর্স পরিবর্তনের প্রস্তাব দেখে নিজে সিদ্ধান্ত নেন। শিক্ষার্থীরা নিজের ম্যাচ স্কোর আর শেখার পরিকল্পনা দেখতে পারে। স্কোর কাউকে বাদ দেওয়ার জন্য নয়।";
const EN_POST = "Teach what the job market asks for, and prove it.\n\nSkillBridge compares skills in real job posts with what each course teaches. Department heads review each proposed course change and decide. Students see their own match and a learning plan. Scores guide learning. They are never used to reject anyone.";

const CHANNELS = [
  ["Department heads", "Founder", "Two direct visits to CSE heads each week", "10 departments"],
  ["Career offices", "Founder (to be named)", "One career office contact each week", "30 customers"],
  ["Referrals", "Founder", "Ask each pilot department for two referrals", "60 customers"],
  ["Student clubs", "Club liaison (to be named)", "One campus skill-gap day each month", "Feedback sessions"],
  ["Employers", "Career office lead (to be named)", "Post one entry-level job for matching each week", "Job posts for the sample"],
];

const WEEKS: [number, number, number, number][] = [
  [1, 1, 0, 0], [2, 1, 0, 0], [3, 1, 2, 0], [4, 2, 3, 0], [5, 2, 4, 4], [6, 3, 4, 6],
  [7, 0, 4, 8], [8, 0, 4, 8], [9, 0, 4, 8], [10, 0, 5, 8], [11, 0, 0, 9], [12, 0, 0, 9],
];
const sum = (i: number) => WEEKS.reduce((a, w) => a + w[i], 0);
let running = 0;
const WEEK_ROWS = WEEKS.map((w) => { running += w[1] + w[2] + w[3]; return { week: w[0], visits: w[1], career: w[2], referrals: w[3], total: running }; });

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Launch plan" lead={`These are plans, not results. Message: "${MESSAGE}"`} />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="posts">
            <h2 id="posts">Launch posts</h2>
            <div className="cols2">
              <div className="panel stack s16">
                <h3 lang="bn">বাংলা পোস্ট</h3>
                <pre className="raw" lang="bn">{BN_POST}</pre>
                <div><CopyButton text={BN_POST} label="Copy Bangla post" /></div>
              </div>
              <div className="panel stack s16">
                <h3>English post</h3>
                <pre className="raw">{EN_POST}</pre>
                <div><CopyButton text={EN_POST} label="Copy English post" /></div>
              </div>
            </div>
          </section>

          <section className="stack s16" aria-labelledby="channels">
            <h2 id="channels">Channel plan</h2>
            <div className="tablewrap"><table><caption>Owner, weekly action and target (plan)</caption>
              <thead><tr><th>Channel</th><th>Owner</th><th>Weekly action</th><th>Target</th></tr></thead>
              <tbody>{CHANNELS.map((c) => <tr key={c[0]}><td>{c[0]}</td><td>{c[1]}</td><td>{c[2]}</td><td>{c[3]}</td></tr>)}</tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="hundred">
            <h2 id="hundred">First 100 customers in 12 weeks</h2>
            <p className="small muted">Plan: 10 departments by founder visits, 30 through career offices, 60 through referrals.</p>
            <div className="tablewrap"><table><caption>Week by week plan (not achieved)</caption>
              <thead><tr><th className="r">Week</th><th className="r">Founder visits</th><th className="r">Career offices</th><th className="r">Referrals</th><th className="r">Running total</th></tr></thead>
              <tbody>
                {WEEK_ROWS.map((r) => <tr key={r.week}><td className="r num">{r.week}</td><td className="r num">{r.visits}</td><td className="r num">{r.career}</td><td className="r num">{r.referrals}</td><td className="r num">{r.total}</td></tr>)}
                <tr><td className="r">Total</td><td className="r num">{sum(1)}</td><td className="r num">{sum(2)}</td><td className="r num">{sum(3)}</td><td className="r num">{sum(1) + sum(2) + sum(3)}</td></tr>
              </tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="pilot">
            <h2 id="pilot">Pilot offer</h2>
            <p>90 days free for one department, in return for feedback.</p>
          </section>

          <section className="stack s16" aria-labelledby="deciding">
            <h2 id="deciding">Deciding number</h2>
            <p>Approved course changes per department. This is the number that tells us whether the product works.</p>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
