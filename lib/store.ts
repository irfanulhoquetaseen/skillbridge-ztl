"use client";
import { useSyncExternalStore } from "react";
import type { AuditEvent, Extraction, Mode, Proposal, Role } from "./domain";
import { analyseGaps, approvedLevels, can, decide, draftProposal, marketPosts, DAY, type Action } from "./engine";
import { PROPOSALS } from "./seed";

export interface ReviewItem { id: string; ref: string; why: string; done: boolean }
export interface State {
  ready: boolean; savedAt: number; role: Role; roleChosen: boolean; lang: "en" | "bn"; aiOn: boolean; live: boolean; threshold: number;
  proposals: Proposal[]; events: AuditEvent[]; queue: ReviewItem[]; student: string; job: string; tourDone: boolean; consent: boolean; seq: number;
}
const KEY = "skillbridge.v1";
const initial = (): State => ({ ready: false, savedAt: 0, role: "student", roleChosen: false, lang: "en", aiOn: true, live: false, threshold: 0.75, proposals: PROPOSALS.map((p) => ({ ...p })), events: [], queue: [], student: "S-01", job: "J-01", tourDone: false, consent: false, seq: 1 });
const SERVER = initial();
let state = SERVER;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
function set(patch: Partial<State>) {
  state = { ...state, ...patch, savedAt: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is full or blocked: keep working in memory */ }
  emit();
}
let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  let next = initial();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as State | null;
    if (raw && Array.isArray(raw.events) && Array.isArray(raw.proposals) && Array.isArray(raw.queue) && Date.now() - raw.savedAt < 30 * DAY)
      next = { ...next, ...raw, events: raw.events.filter((e) => Date.now() - +new Date(e.at) < 30 * DAY) };
  } catch { /* unreadable data: start fresh */ }
  set({ ...next, ready: true, live: false });
  fetch("/api/extract").then((r) => r.json()).then((j) => { if (j?.live) set({ live: true }); }).catch(() => {});
}
export const getState = () => state;
export function useStore(): State {
  return useSyncExternalStore((f) => { subs.add(f); queueMicrotask(start); return () => { subs.delete(f); }; }, () => state, () => SERVER);
}

export function log(e: { agent: string; action: string; ref: string; before?: string; after?: string; reason?: string; mode?: Mode }) {
  const id = `A-${String(state.seq).padStart(4, "0")}`;
  const ev: AuditEvent = { before: "", after: "", reason: "", mode: "rules", ...e, id, at: new Date().toISOString(), role: state.role };
  set({ events: [ev, ...state.events].slice(0, 500), seq: state.seq + 1 });
  return id;
}
const allow = (a: Action) => can(state.role, a);
const DENIED = "Your demo role cannot do this. Change the role in the header.";

export const setLang = (lang: State["lang"]) => set({ lang });
export const setConsent = () => set({ consent: true });
export const endTour = () => set({ tourDone: true });
export const select = (p: { student?: string; job?: string }) => set(p);
export function setRole(role: Role, chosen = true) { if (state.role !== role || (chosen && !state.roleChosen)) set({ role, roleChosen: chosen || state.roleChosen }); }

export function recordExtraction(ref: string, x: Extraction, mode: Mode) {
  log({ agent: "Job Reader", action: "Extract skills", ref, after: `${x.skills.length} skills`, reason: "R1, R4", mode });
  log({ agent: "Checker", action: "Check extraction", ref, after: `Confidence ${x.confidence}`, reason: "Schema, IDs and exact quotes", mode: "rules" });
  if (x.skills.length && (x.confidence < state.threshold || x.conflicts.length) && !state.queue.some((q) => q.ref === ref && !q.done))
    set({ queue: [{ id: `Q-${state.seq}`, ref, why: x.conflicts.length ? "Conflicting levels (E2)" : `Confidence ${x.confidence} is below ${state.threshold}`, done: false }, ...state.queue] });
}
export function resolveReview(id: string) {
  if (!allow("admin") && !allow("review-proposal")) return DENIED;
  const q = state.queue.find((x) => x.id === id); if (!q || q.done) return null;
  set({ queue: state.queue.map((x) => (x.id === id ? { ...x, done: true } : x)) });
  log({ agent: "Person", action: "Check extraction by hand", ref: q.ref, before: "Waiting", after: "Checked", reason: q.why, mode: "person" });
  return null;
}
export function decideProposal(id: string, status: "approved" | "rejected", reason: string): string | null {
  const p = state.proposals.find((x) => x.id === id); if (!p) return "Proposal not found.";
  const now = analyseGaps(marketPosts(), approvedLevels(state.proposals));
  const r = decide(p, state.role, status, reason, now.total);
  if (!r.ok) return r.error;
  if (!r.changed) return null; // idempotent
  const list = state.proposals.map((x) => (x.id === id ? r.proposal : x));
  const next = analyseGaps(marketPosts(), approvedLevels(list));
  const ref = log({ agent: "Person", action: status === "approved" ? "Approve proposal" : "Reject proposal", ref: id, before: `pending, alignment ${now.alignment}%`, after: `${status}, projected alignment ${next.alignment}%`, reason: reason.trim(), mode: "person" });
  set({ proposals: list.map((x) => (x.id === id ? { ...x, auditRef: ref } : x)) });
  return null;
}
export function editProposal(id: string, text: string, reason: string): string | null {
  if (!allow("review-proposal")) return DENIED;
  const p = state.proposals.find((x) => x.id === id);
  if (!p || p.status !== "pending") return "Only a pending proposal can be edited.";
  if (text.trim().length < 10 || text.trim().split(/\s+/).length > 40) return "Keep the text between 10 characters and 40 words.";
  if (reason.trim().length < 5 || reason.length > 300) return "Write a reason of 5 to 300 characters.";
  set({ proposals: state.proposals.map((x) => (x.id === id ? { ...x, text: text.trim() } : x)) });
  log({ agent: "Person", action: "Edit proposal", ref: id, before: p.text, after: text.trim(), reason: reason.trim(), mode: "person" });
  return null;
}
export function reopenProposal(id: string) {
  if (!allow("review-proposal")) return DENIED;
  const p = state.proposals.find((x) => x.id === id); if (!p || p.status === "pending") return null;
  set({ proposals: state.proposals.map((x) => (x.id === id ? { ...x, status: "pending", reviewer: null, reason: "", auditRef: undefined } : x)) });
  log({ agent: "Person", action: "Reopen proposal", ref: id, before: p.status, after: "pending", reason: "Demo replay", mode: "person" });
  return null;
}
export function draftNext(): { error?: string; id?: string } {
  if (!allow("draft-proposal")) return { error: "Only the department head can ask for a draft." };
  const d = draftProposal(analyseGaps(marketPosts(), approvedLevels(state.proposals)), state.proposals);
  if (!d) return { error: "Every open gap already has a proposal." };
  const id = `P-${String(state.proposals.length + 1).padStart(2, "0")}`;
  set({ proposals: [...state.proposals, { ...d, id }] });
  log({ agent: "Curriculum Drafter", action: "Draft proposal", ref: id, after: "pending", reason: "R6, R10" });
  return { id };
}
export function setAi(on: boolean) { if (!allow("admin")) return DENIED; if (on === state.aiOn) return null; set({ aiOn: on }); log({ agent: "Person", action: "Change AI mode", ref: "AI", before: on ? "off" : "on", after: on ? "on" : "off", reason: "Admin control", mode: "person" }); return null; }
export function setThreshold(v: number) {
  if (!allow("admin")) return DENIED; if (!(v >= 0.5 && v <= 0.95)) return "Choose a value from 0.50 to 0.95."; if (v === state.threshold) return null;
  const before = state.threshold; set({ threshold: v }); log({ agent: "Person", action: "Change confidence threshold", ref: "Threshold", before: String(before), after: String(v), reason: "Admin control", mode: "person" }); return null;
}
export function resetDemo() { const { lang, live, role, roleChosen } = state; set({ ...initial(), ready: true, lang, live, role, roleChosen, tourDone: true }); log({ agent: "Person", action: "Reset demo", ref: "Data", after: "Sample data restored", reason: "Requested by visitor", mode: "person" }); }
export function deleteData() { try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } state = { ...initial(), ready: true, live: state.live }; emit(); }
export function exportData() { const { ready: _r, live: _l, ...rest } = state; return JSON.stringify({ exportedAt: new Date().toISOString(), note: "Synthetic sample data", ...rest }, null, 2); }
