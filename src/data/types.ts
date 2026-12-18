// Shared types for the prototype.

export type UserGroup = 'non_user' | 'basic' | 'self_taught';
export type Location = 'office' | 'site_near' | 'site_far';
export type Round = 0 | 6 | 12;

export const USER_GROUPS: { id: UserGroup; label: string }[] = [
  { id: 'non_user', label: 'Non-user (chưa dùng AI)' },
  { id: 'basic', label: 'Basic user (dùng cơ bản)' },
  { id: 'self_taught', label: 'Self-taught user (tự học, dùng thường xuyên)' },
];

export const LOCATIONS: { id: Location; label: string }[] = [
  { id: 'office', label: 'Văn phòng' },
  { id: 'site_near', label: 'Công trường gần' },
  { id: 'site_far', label: 'Công trường xa' },
];

export const ROUNDS: { id: Round; label: string }[] = [
  { id: 0, label: 'Baseline tháng 0' },
  { id: 6, label: 'Tháng 6' },
  { id: 12, label: 'Tháng 12' },
];

/**
 * One anonymous survey response. It holds no name, email, employee ID,
 * timestamp, IP or device data: only the three grouping fields and the answers.
 */
export interface SurveyResponse {
  group: UserGroup;
  location: Location;
  round: Round;
  /** Self-efficacy in USING AI for a task, 0–100 in steps of 10, keyed by task id. */
  seUse: Record<string, number>;
  /** Self-efficacy in VERIFYING AI output for a task, 0–100 in steps of 10. */
  seVerify: Record<string, number>;
  /** Verification exercises: exercise id -> true if the planted error was found. */
  exercises: Record<string, boolean>;
  /** Likert items, 1–5, keyed by item id (see src/data/survey.ts). */
  likert: Record<string, number>;
  /** Self-reported hours per week saved by AI. */
  hoursSaved: number;
  /** Self-reported hours per week spent verifying AI output. */
  hoursVerifying: number;
  /** Self-reported % of working time shifted from Category A to Category C work. */
  timeShiftPct: number;
  /** Learned AI use mainly from a colleague or champion. */
  learnedFromPeer: boolean;
}

/** Organisation-level records (not survey). Demo values only. */
export interface OrgRecords {
  quarters: string[];
  /** Indicator 4: tools or practices shared by champions and reused by others. */
  championPracticesReused: number[];
  /** Indicator 9: % of AI output verified and signed per procedure. */
  aiOutputVerifiedPct: number[];
  /** Indicator 11: Category A tasks with official Human–AI working rules (out of 17). */
  categoryATasksWithRules: number[];
  /** Indicator 11: JD updated (true/false) per quarter. */
  jdUpdated: boolean[];
  /** Indicator 12: error and rework rate of acceptance dossiers (%). */
  dossierReworkPct: number[];
  /** Indicator 12: average days to complete a payment dossier. */
  paymentDossierDays: number[];
  /** Indicator 13 (month 12 only): attrition rate % and internal transfers. */
  attritionPct: { baseline: number; month12: number };
  internalTransfers: { baseline: number; month12: number };
}

export interface DemoData {
  note: string;
  responses: SurveyResponse[];
  records: OrgRecords;
}
