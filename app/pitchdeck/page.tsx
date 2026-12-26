import type { Metadata } from "next";
import { PublicShell, PageHead } from "@/components/ui";
import { COSTS, PRICES, YEARS, cost, margin, money, revenue } from "@/lib/business";

export const metadata: Metadata = { title: "Pitch deck" };

const fmt = (n: number) => n.toLocaleString("en-US");
const rows = YEARS.map((y) => ({ ...y, rev: revenue(y), cst: cost(y), m: margin(y) }));
const maxRev = Math.max(...rows.map((r) => r.rev));
const y5 = YEARS[YEARS.length - 1];
const y5Parts = [y5.universities * PRICES.university, y5.employers * PRICES.employer, y5.students * PRICES.student];
const total5 = revenue(y5);

const LOCAL = [
  ["Local", "Dhaka, 10 private universities", "CSE first, Bangla and English, light pages for weak connections"],
  ["National", "All eight divisions, polytechnics, more programmes", "bKash, Nagad, bank transfer, prices in BDT, hosting reviewed against Bangladesh law before launch"],
  ["Global", "India, Kenya, United Kingdom", "India: English and Hindi, INR, DPDP Act 2023. Kenya: English and Swahili, KES, Data Protection Act 2019. UK: English, GBP, UK GDPR and Equality Act 2010"],
];

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Pitch deck" lead="Revenue, cost and margin. Every figure is a projection from the assumptions listed below." />
        <div className="stack s40">
          <section className="stack s16" aria-labelledby="who">
            <h2 id="who">Who pays</h2>
            <div className="tablewrap"><table><caption>Prices and cost to serve a year (Projection)</caption>
              <thead><tr><th>Payer</th><th className="r">Price per year (US$)</th><th className="r">Cost to serve (US$)</th></tr></thead>
              <tbody>
                <tr><td>Universities</td><td className="r num">{fmt(PRICES.university)}</td><td className="r num">{fmt(COSTS.university)}</td></tr>
                <tr><td>Employers</td><td className="r num">{fmt(PRICES.employer)}</td><td className="r num">{fmt(COSTS.employer)}</td></tr>
                <tr><td>Students (optional skill passport; basic match free)</td><td className="r num">{fmt(PRICES.student)}</td><td className="r num">{fmt(COSTS.student)}</td></tr>
              </tbody>
            </table></div>
          </section>

          <section className="stack s16" aria-labelledby="plan">
            <h2 id="plan">Five-year projection</h2>
            <p className="small muted">Projection. Revenue, cost and margin are calculated in code from the counts and prices.</p>
            <div className="stack s8" role="img" aria-label={`Bar chart of projected revenue: ${rows.map((r) => `year ${r.year} ${money(r.rev)}`).join(", ")}`}>
              {rows.map((r) => (
                <div key={r.year} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                  <span className="num" style={{ width: 64, flex: "none" }}>Year {r.year}</span>
                  <span style={{ flex: 1, minWidth: 0, background: "#E3E9F1", borderRadius: 4, height: 24, display: "block" }}>
                    <span style={{ display: "block", height: 24, width: `${Math.max(2, (r.rev / maxRev) * 100)}%`, background: "#1F4FD8", borderRadius: 4 }} />
                  </span>
                  <span className="num" style={{ width: 80, flex: "none", textAlign: "right" }}>{money(r.rev)}</span>
                </div>
              ))}
            </div>
            <div className="tablewrap"><table><caption>Projection by year</caption>
              <thead><tr><th>Year</th><th className="r">Universities</th><th className="r">Employers</th><th className="r">Paying students</th><th className="r">Revenue (Projection)</th><th className="r">Cost to serve</th><th className="r">Gross margin</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.year}><td>{r.year}</td><td className="r num">{fmt(r.universities)}</td><td className="r num">{fmt(r.employers)}</td><td className="r num">{fmt(r.students)}</td><td className="r num">{money(r.rev)}</td><td className="r num">{money(r.cst)}</td><td className="r num">{r.m}%</td></tr>
              ))}</tbody>
            </table></div>
            <p className="note">Year 5 revenue breakdown: {money(y5Parts[0])} universities + {money(y5Parts[1])} employers + {money(y5Parts[2])} students = {money(total5)} (Projection).</p>
          </section>

          <section className="stack s16" aria-labelledby="assump">
            <h2 id="assump">Assumptions</h2>
            <ul className="stack s8">
              <li>Prices are in US$ per year, as listed above.</li>
              <li>Counts per year are planning targets, not signed contracts.</li>
              <li>Cost to serve per payer is fixed for the model; planned gross margin in year 5 is 80%.</li>
              <li>Pilot price and payment terms are not yet agreed with any university.</li>
              <li>Currency conversion and local taxes are not modelled.</li>
            </ul>
          </section>

          <section className="stack s16" aria-labelledby="markets">
            <h2 id="markets">Markets</h2>
            <div className="tablewrap"><table><caption>Local, national and global plan (Projection)</caption>
              <thead><tr><th>Scope</th><th>Who</th><th>Notes</th></tr></thead>
              <tbody>{LOCAL.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
            </table></div>
            <p className="small muted">Each country needs its own skill dictionary and level mapping.</p>
          </section>

          <section className="stack s16" aria-labelledby="infra">
            <h2 id="infra">Infrastructure</h2>
            <p>One region, then national hosting with an offline queue, then one data region per country.</p>
          </section>

          <section className="stack s16" aria-labelledby="risk">
            <h2 id="risk">Main risk and test</h2>
            <p className="note warn">Main risk: universities buy slowly.</p>
            <p>Test: 90-day pilots with 3 departments. Continue if 2 of 3 approve at least one change and agree a price.</p>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
