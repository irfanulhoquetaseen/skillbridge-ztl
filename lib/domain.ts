export type Level = 0 | 1 | 2 | 3;
export type Role = "student" | "head" | "admin";
export type Mode = "rules" | "live-ai" | "person";
export interface Skill { id: string; nameEn: string; nameBn: string; aliases: string[] }
export interface PostSkill { skillId: string; level: Level; weight: 1 | 2 | 3; quote: string }
export interface Flag { code: "R8" | "E1" | "E2" | "E3" | "E4" | "E5" | "E6"; text: string; quote?: string }
export interface JobPost { id: string; title: string; employer: string; text: string; postedAt: string; set: "market" | "test"; skills: PostSkill[]; flags: Flag[] }
export interface StudentSkill { skillId: string; level: Level; evidence: string | null }
export interface Student { id: string; name: string; program: string; skills: StudentSkill[] }
export interface Clo { id: string; text: string; skillId: string; level: Level }
export interface Course { code: string; title: string; clos: Clo[] }
export type ProposalStatus = "pending" | "approved" | "rejected";
export interface Proposal { id: string; courseCode: string; skillId: string; weeks: number; text: string; status: ProposalStatus; reviewer: string | null; reason: string; auditRef?: string }
export interface Cohort { id: string; name: string; graduates: number; responses: number; placed: number }
export interface Rule { id: string; text: string; version: string }
export interface AuditEvent { id: string; at: string; role: Role; agent: string; action: string; ref: string; before: string; after: string; reason: string; mode: Mode }
export interface ExtractedSkill extends PostSkill { at: number; cue: string; cueAt: number }
export interface Extraction {
  skills: ExtractedSkill[]; unmapped: string[]; flags: Flag[]; confidence: number;
  conflicts: { skillId: string; quotes: string[] }[]; question: string | null; duplicateOf: string | null;
}
