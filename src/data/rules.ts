// Diagnostic rules from the Week 8 brief. Each rule: if the results show X, then action Y.
// Thresholds are ASSUMPTIONS of this prototype (the brief does not give numbers); edit them here.

export interface RuleThresholds {
  /** Self-efficacy "rises": mean change vs baseline, in points on the 0–100 scale. */
  seRisePoints: number;
  /** Behaviour "changes": change vs baseline in % of time shifted from Category A to C. */
  behaviourChangePct: number;
  /** Thriving "falls": change vs baseline on the 1–5 scale (vitality and learning mean). */
  thrivingFall: number;
  /** Remote-site rule applies from this round (months). The brief says "after 3 months". */
  remoteRuleFromRound: 0 | 6 | 12;
}

export const THRESHOLDS: RuleThresholds = {
  seRisePoints: 10,
  behaviourChangePct: 5,
  thrivingFall: -0.2,
  remoteRuleFromRound: 6,
};

export interface DiagnosticRule {
  id: string;
  /** "X" in "if X then Y". */
  condition: string;
  /** Interpretation from the brief. */
  meaning: string;
  /** "Y" in "if X then Y". */
  action: string;
  status: 'week8' | 'draft';
}

export const RULES: DiagnosticRule[] = [
  {
    id: 'R1',
    condition: 'Self-efficacy tăng nhưng hành vi không đổi',
    meaning:
      'Kỹ sư đã học nhưng không áp dụng được. Rào cản là Opportunity (pillar 2: Human–AI working rules, trách nhiệm ký), không phải Ability.',
    action: 'Sửa quy tắc làm việc, công cụ và thời gian trước khi thêm đào tạo.',
    status: 'week8',
  },
  {
    id: 'R2',
    condition: 'Hành vi thay đổi nhưng thriving giảm',
    meaning: 'Chương trình đang tạo thêm áp lực.',
    action: 'Xem lại cơ chế Time Dividend.',
    status: 'week8',
  },
  {
    id: 'R3',
    condition: 'Sau 3 tháng, tỷ lệ tham gia ở các dự án vùng xa thấp hơn các dự án còn lại',
    meaning:
      'Chương trình chưa tới được kỹ sư ở công trường xa. (Bản gốc so với văn phòng; bản mẫu không còn lựa chọn văn phòng nên so nhóm dự án vùng xa với các dự án còn lại.)',
    action: 'Bổ sung champion tại công trường và rút ngắn các học phần.',
    status: 'draft',
  },
];
