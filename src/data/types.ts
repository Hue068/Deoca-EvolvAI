// Shared types for the prototype.

export type UserGroup = 'non_user' | 'basic' | 'self_taught';
/** Project (work location) ids. Labels and the "remote" flag are in LOCATIONS. */
export type Location =
  | 'hcm_tl_mt'
  | 'hcm_lt'
  | 'dd_tl'
  | 'hn_cl'
  | 'qn_pk'
  | 'dai_ngai'
  | 'hoang_lien'
  | 'vinh_tt'
  | 'thanh_hoa'
  | 'hcm_tdm_ct'
  | 'mt_ct'
  | 'hoa_xuan';
export type Round = 0 | 6 | 12;

export const USER_GROUPS: { id: UserGroup; label: string }[] = [
  { id: 'non_user', label: 'Non-user (chưa dùng AI)' },
  { id: 'basic', label: 'Basic user (dùng cơ bản)' },
  { id: 'self_taught', label: 'Self-taught user (tự học, dùng thường xuyên)' },
];

/**
 * Work locations = the 12 projects.
 * `remote` is an ASSUMPTION of the prototype (mountain or border projects far from
 * head office), used only by diagnostic rule 3. Edit it here.
 */
export const LOCATIONS: { id: Location; label: string; remote: boolean }[] = [
  { id: 'hcm_tl_mt', label: 'Cao tốc TP.HCM – Trung Lương – Mỹ Thuận', remote: false },
  { id: 'hcm_lt', label: 'Cao tốc TP.HCM – Long Thành', remote: false },
  { id: 'dd_tl', label: 'Cao tốc Đồng Đăng – Trà Lĩnh', remote: true },
  { id: 'hn_cl', label: 'Cao tốc Hữu Nghị – Chi Lăng', remote: true },
  { id: 'qn_pk', label: 'Cao tốc Quy Nhơn – Pleiku', remote: true },
  { id: 'dai_ngai', label: 'Cầu Đại Ngãi 1', remote: false },
  { id: 'hoang_lien', label: 'Hầm Hoàng Liên', remote: true },
  { id: 'vinh_tt', label: 'Cao tốc Vinh – Thanh Thủy', remote: true },
  { id: 'thanh_hoa', label: 'Đường bộ ven biển Thanh Hóa, dự án thành phần 1 (Hoằng Thanh – Sầm Sơn)', remote: false },
  { id: 'hcm_tdm_ct', label: 'Cao tốc TP.HCM – Thủ Dầu Một – Chơn Thành', remote: false },
  { id: 'mt_ct', label: 'Cao tốc Mỹ Thuận – Cần Thơ', remote: false },
  { id: 'hoa_xuan', label: 'Cụm nút giao thông cầu Hòa Xuân, TP. Đà Nẵng', remote: false },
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
  /** Learned AI use mainly from a colleague or from a trainer. */
  learnedFrom: 'colleague' | 'trainer';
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
