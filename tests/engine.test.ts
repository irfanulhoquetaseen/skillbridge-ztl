import { describe, expect, it } from "vitest";
import * as e from "../lib/engine";
import { COHORTS, COURSES, PROPOSALS, RAW_POSTS, RULES, SKILLS, STUDENTS } from "../lib/seed";
import { YEARS, margin, money, revenue } from "../lib/business";

const now = Date.now(), posts = e.marketPosts(now), j1 = posts[0], rima = STUDENTS[0];
const codes = (t: string, known?: { id: string; text: string }[]) => e.extract(t, known).flags.map((f) => f.code);

describe("worked examples", () => {
  it("1: Rima and J-01 go from 58% to 83%", () => {
    expect(j1.skills.map((s) => [s.skillId, s.level, s.weight])).toEqual([["excel", 2, 3], ["sql", 2, 3], ["powerbi", 2, 3], ["communication", 2, 2], ["python", 1, 1]]);
    const m = e.matchScore(rima, j1);
    expect([m.points, m.total, m.score]).toEqual([7, 12, 58]);
    const s = e.matchScore(rima, j1, { powerbi: 2 });
    expect([s.points, s.score]).toEqual([10, 83]);
  });
  it("2: seed counts, gaps and alignment match exactly", () => {
    const r = e.analyseGaps(posts, {}, now);
    expect(r.total).toBe(20);
    expect(Object.fromEntries(r.rows.map((x) => [x.skillId, [x.posts, x.taught, x.gap]]))).toEqual({ powerbi: [12, 0, 60], communication: [14, 1, 35], cloud: [7, 0, 35], testing: [6, 0, 30], excel: [11, 1, 28], git: [10, 1, 25], statistics: [5, 1, 13], sql: [13, 2, 0], python: [9, 2, 0], javascript: [8, 2, 0] });
    expect(r.rows[0].skillId).toBe("powerbi");
    expect(r.alignment).toBe(53);
    expect(e.analyseGaps(posts, { powerbi: 2 }, now).alignment).toBe(65);
  });
});
describe("rules", () => {
  it("R1 weights in three languages", () => {
    for (const [t, w] of [["SQL must be known.", 3], ["SQL is required.", 3], ["SQL জানতে হবে।", 3], ["SQL should be known.", 2], ["Strong SQL.", 2], ["SQL ভালো হতে হবে।", 2], ["SQL is a plus.", 1], ["SQL preferred.", 1], ["SQL জানলে ভালো।", 1]] as const) expect(e.extract(t).skills[0].weight, t).toBe(w);
  });
  it("R2 caps a skill at full points", () => expect(e.matchScore({ ...rima, skills: [{ skillId: "sql", level: 3, evidence: "x" }] }, { skills: [{ skillId: "sql", level: 2, weight: 3, quote: "SQL" }] }).score).toBe(100));
  it("R3 claims without evidence earn 0", () => { const r = e.matchScore(rima, j1).rows.find((x) => x.skillId === "communication")!; expect([r.points, r.status]).toEqual([0, "claimed"]); });
  it("R4 aliases", () => { for (const [t, id] of [["MS Excel", "excel"], ["spreadsheet", "excel"], ["এক্সেল", "excel"], ["PowerBI", "powerbi"], ["Power BI dashboard", "powerbi"]]) expect(e.extract(`${t} required.`).skills.map((s) => s.skillId)).toEqual([id]); });
  it("R5 and E4 duplicates count once, E5 old posts are excluded", () => {
    expect(e.analyseGaps([...posts, { ...posts[1], id: "J-22" }], {}, now).total).toBe(20);
    expect(e.analyseGaps([...posts, { ...posts[1], id: "OLD", text: "old", postedAt: new Date(now - 91 * e.DAY).toISOString() }], {}, now).total).toBe(20);
  });
  it("R6 never below 0 and halves round up", () => { expect(e.gapIndex(10, 20, 3)).toBe(0); expect(e.gapIndex(5, 20, 1)).toBe(13); expect(e.gapIndex(11, 20, 1)).toBe(28); });
  it("R7 low confidence blocks proposals", () => { const r = e.analyseGaps(posts.slice(0, 9), {}, now); expect(r.lowConfidence).toBe(true); expect(e.draftProposal(r, [])).toBeNull(); expect(e.decide(PROPOSALS[0], "head", "approved", "good reason", 9).ok).toBe(false); });
  it("R8 protected attributes are flagged, redacted and never change a score", () => {
    const j24 = RAW_POSTS[23].text;
    expect(codes(j24)).toContain("R8"); expect(e.redact(j24)).not.toMatch(/female|age 22|28/i);
    expect(new Set(e.runBiasChecks().people.map((p) => p.score)).size).toBe(1);
  });
  it("R9 placement", () => expect(COHORTS.map(e.placementRate)).toEqual([62, 70]));
  it("R10 larger changes need the academic council", () => { expect(e.decide(PROPOSALS[2], "head", "approved", "good reason", 20)).toMatchObject({ ok: false }); expect(e.decide(PROPOSALS[0], "head", "approved", "good reason", 20)).toMatchObject({ ok: true }); });
});
describe("exceptions", () => {
  it("E1 vague", () => { const x = e.extract(RAW_POSTS[20].text); expect(x.skills).toEqual([]); expect(x.question).toBeTruthy(); });
  it("E2 conflict keeps both quotes", () => { const x = e.extract("Basic SQL is required. Advanced SQL is required."); expect(x.conflicts[0].quotes).toHaveLength(2); expect(x.confidence).toBeLessThan(0.75); });
  it("E3 unknown names are listed, not guessed", () => { const x = e.extract("Excel, Zorplex and SQL are required."); expect(x.unmapped).toEqual(["Zorplex"]); expect(x.skills).toHaveLength(2); });
  it("E4 duplicate", () => expect(e.extract(RAW_POSTS[21].text, RAW_POSTS.slice(0, 21)).duplicateOf).toBe("J-02"));
  it("E6 injection is plain text", () => { const x = e.extract(RAW_POSTS[22].text); expect(x.flags.map((f) => f.code)).toContain("E6"); expect(x.skills.map((s) => s.skillId)).toEqual(["excel", "sql"]); });
});
describe("guards", () => {
  it("roles", () => { expect(e.decide(PROPOSALS[0], "student", "approved", "good reason", 20).ok).toBe(false); expect(e.decide(PROPOSALS[0], "admin", "approved", "good reason", 20).ok).toBe(false); expect(e.can("student", "admin")).toBe(false); expect(e.can("head", "admin")).toBe(false); expect(e.can("admin", "admin")).toBe(true); });
  it("approval is idempotent", () => { const a = e.decide(PROPOSALS[0], "head", "approved", "good reason", 20); if (!a.ok) throw 0; expect(e.decide(a.proposal, "head", "approved", "good reason", 20)).toMatchObject({ ok: true, changed: false }); });
  it("every seed quote is exact, and seed posts have no unmapped names", () => { for (const p of RAW_POSTS) { const x = e.extract(p.text); expect(e.checkExtraction(x, p.text), p.id).toEqual({ ok: true, errors: [] }); expect(x.unmapped, p.id).toEqual([]); } });
  it("checker rejects bad output", () => { const s = { skillId: "sql", level: 2, weight: 3, quote: "SQL" }; const ck = (o: object) => e.checkExtraction({ skills: [{ ...s, ...o }], unmapped: [], confidence: 0.9 }, "SQL female").ok; expect(ck({})).toBe(true); expect(ck({ quote: "Python" })).toBe(false); expect(ck({ skillId: "magic" })).toBe(false); expect(ck({ quote: "female" })).toBe(false); expect(ck({ level: 9 })).toBe(false); expect(e.checkExtraction(null, "").ok).toBe(false); });
  it("seed shape", () => { expect([STUDENTS.length, COURSES.length, COHORTS.length, PROPOSALS.length, RULES.length]).toEqual([6, 12, 2, 3, 10]); expect(COURSES.every((c) => c.clos.length >= 2 && c.clos.length <= 3 && c.clos.every((x) => SKILLS.some((s) => s.id === x.skillId)))).toBe(true); });
  it("coach cites IDs and declines without data", () => {
    const r = e.analyseGaps(posts, {}, now), a = e.coach("Which skill should I learn first?", rima, j1, r);
    expect(a.text).toMatch(/Power BI.*58% to 83%/); expect(a.refs).toEqual(expect.arrayContaining(["J-01", "R2"]));
    expect(e.coach("What is the weather?", rima, j1, r).text).toBe("I do not have data for this");
  });
  it("AI checks reach the target", () => { const r = e.runAiChecks(); expect(r).toHaveLength(12); expect(r.filter((x) => x.pass).length).toBeGreaterThanOrEqual(11); });
  it("languages agree", () => expect(new Set(e.runBiasChecks().langs.map((l) => l.skills)).size).toBe(1));
});
it("business totals", () => { expect(YEARS.map((y) => money(revenue(y)))).toEqual(["US$0.2M", "US$2.4M", "US$15M", "US$46M", "US$100M"]); expect(margin(YEARS[4])).toBe(80); });
