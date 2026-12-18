// Single source of truth for the programme indicators.
// Rows 1–13 follow the Week 8 indicator table. S1–S2 are supplementary views
// the dashboard needs (confidence vs verification gap, Time Dividend hours).
// Every page renders from this file, so edit wording, timing or pillars here.

export type Pillar = 'P1' | 'P2' | 'P3';
export type Amo = 'Ability' | 'Motivation' | 'Opportunity' | 'Outcome';
export type Direction = 'up' | 'down' | 'neutral';
export type DataSource = 'survey' | 'records';

/**
 * Metric keys the dashboard knows how to compute.
 * Survey metrics are computed from responses and obey the minimum-size rule.
 * Record metrics come from organisation-level records (demo data only).
 */
export type MetricKey =
  | 'seUse'
  | 'seVerify'
  | 'exercisePass'
  | 'learnedFromColleague'
  | 'learnedFromTrainer'
  | 'vitality'
  | 'learning'
  | 'clarity'
  | 'fairness'
  | 'timeShift'
  | 'gap'
  | 'hoursSaved'
  | 'hoursVerifying'
  | 'championPractices'
  | 'aiVerified'
  | 'catARules'
  | 'dossierRework'
  | 'paymentDays'
  | 'attrition'
  | 'transfers';

export interface MetricDef {
  key: MetricKey;
  label: string;
  unit: string;
  /** Decimal places when displayed. */
  digits: number;
}

export interface Indicator {
  id: string;
  /** Concept from the Week 8 table, e.g. "Self-efficacy". */
  construct: string;
  nameVi: string;
  nameEn: string;
  pillars: Pillar[];
  /** AMO element. ASSUMPTION: mapped by the prototype author; check against the brief. */
  amo: Amo;
  howMeasured: string;
  whenMeasured: string;
  /** Rounds (months) when this indicator is scheduled. Records use quarters instead. */
  scheduledRounds?: (0 | 6 | 12)[];
  unit: string;
  direction: Direction;
  source: DataSource;
  metrics: MetricDef[];
  /** Where the scale is adapted from. Never "validated". */
  adaptedFrom: string;
  /** True for S1/S2, which are not rows of the Week 8 table. */
  supplementary?: boolean;
  /** Note on how this prototype collects it. */
  prototypeNote?: string;
}

export const PILLARS: Record<Pillar, string> = {
  P1: 'P1 Career transition',
  P2: 'P2 Human–AI working rules',
  P3: 'P3 Differentiated learning và Time Dividend',
};

export const INDICATORS: Indicator[] = [
  {
    id: '1',
    construct: 'Self-efficacy',
    nameVi: 'Mức tự tin khi dùng và kiểm tra AI, theo 2 nhóm người dùng (chưa dùng / đã dùng AI)',
    nameEn: 'Confidence score in using and verifying AI, by user group (2 groups: non-user, user)',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Scaled survey, before and after',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Điểm 0–100',
    direction: 'up',
    source: 'survey',
    metrics: [
      { key: 'seUse', label: 'Dùng AI', unit: '/100', digits: 0 },
      { key: 'seVerify', label: 'Kiểm tra kết quả AI', unit: '/100', digits: 0 },
    ],
    adaptedFrom: 'Adapted from Bandura (2006), Guide for constructing self-efficacy scales: thang 0–100, bước 10, cách hỏi "có thể làm".',
  },
  {
    id: '2',
    construct: 'Self-efficacy (mastery experience)',
    nameVi: 'Tỷ lệ làm đúng bài kiểm tra kết quả AI cho việc Category A',
    nameEn: 'Success rate on verification exercises for Category A work',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Graded practical exercise',
    whenMeasured: 'Each learning round',
    scheduledRounds: [0, 6, 12],
    unit: '%',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'exercisePass', label: 'Tỷ lệ bài làm đúng', unit: '%', digits: 0 }],
    adaptedFrom: 'Group-written exercises with a fixed answer key.',
    prototypeNote: 'Bản mẫu dùng 3 bài trắc nghiệm trong khảo sát. Thực tế nên chấm ở mỗi đợt học.',
  },
  {
    id: '3',
    construct: 'Observational learning',
    nameVi: '% kỹ sư cho biết học cách dùng AI chủ yếu từ đồng nghiệp, so với từ trainer',
    nameEn: '% of engineers who say they learned AI use from a colleague or champion',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Survey',
    whenMeasured: 'Month 6',
    scheduledRounds: [6],
    unit: '%',
    direction: 'up',
    source: 'survey',
    metrics: [
      { key: 'learnedFromColleague', label: 'Học chủ yếu từ đồng nghiệp', unit: '%', digits: 0 },
      { key: 'learnedFromTrainer', label: 'Học chủ yếu từ trainer', unit: '%', digits: 0 },
    ],
    adaptedFrom: 'Group-written questionnaire (Bandura, observational learning).',
    prototypeNote: 'Câu hỏi có 2 lựa chọn: đồng nghiệp hoặc trainer. Bảng Week 8 ghi "colleague or champion"; khảo sát dùng từ "trainer".',
  },
  {
    id: '4',
    construct: 'Observational learning',
    nameVi: 'Số công cụ hoặc cách làm do champion chia sẻ và được người khác dùng lại',
    nameEn: 'Number of tools or practices shared by champions and reused by others',
    pillars: ['P3'],
    amo: 'Opportunity',
    howMeasured: 'Mentor records',
    whenMeasured: 'Quarterly',
    unit: 'Số lượng',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'championPractices', label: 'Cách làm được dùng lại', unit: '', digits: 0 }],
    adaptedFrom: 'Mentor records (no scale).',
  },
  {
    id: '5',
    construct: 'Thriving: vitality',
    nameVi: 'Mức năng lượng, không bị kiệt sức',
    nameEn: 'Energy level, not burnt out',
    pillars: ['P1', 'P2', 'P3'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Thang 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'vitality', label: 'Vitality', unit: '/5', digits: 2 }],
    adaptedFrom: 'Adapted from Porath et al. (2012), thriving at work (vitality), plus one group-written reverse item.',
  },
  {
    id: '6',
    construct: 'Thriving: learning',
    nameVi: 'Cảm nhận đang học hỏi và phát triển trong công việc',
    nameEn: 'Feeling of learning and developing at work',
    pillars: ['P3'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Thang 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'learning', label: 'Learning', unit: '/5', digits: 2 }],
    adaptedFrom: 'Adapted from Porath et al. (2012), thriving at work (learning).',
  },
  {
    id: '7',
    construct: 'Motivation (hygiene, Herzberg)',
    nameVi: 'Mức rõ ràng về vai trò tương lai (an toàn việc làm)',
    nameEn: 'Clarity about the future role (job security)',
    pillars: ['P1'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Months 6, 12',
    scheduledRounds: [6, 12],
    unit: 'Thang 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'clarity', label: 'Clarity of future role', unit: '/5', digits: 2 }],
    adaptedFrom: 'Group-written questionnaire (Herzberg hygiene factor).',
  },
  {
    id: '8',
    construct: 'Equity (Equity Theory)',
    nameVi: 'Cảm nhận công bằng về cơ hội học và sự ghi nhận, theo nhóm người dùng và theo dự án',
    nameEn: 'Perceived fairness of learning opportunity and recognition, split by user group and by project',
    pillars: ['P1', 'P3'],
    amo: 'Motivation',
    howMeasured: 'Survey, split by group',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Thang 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'fairness', label: 'Perceived fairness', unit: '/5', digits: 2 }],
    adaptedFrom: 'Group-written questionnaire (Adams, Equity Theory).',
  },
  {
    id: '9',
    construct: 'Behaviour',
    nameVi: '% kết quả AI được kiểm tra và ký đúng quy trình',
    nameEn: '% of AI output verified and signed according to procedure',
    pillars: ['P2'],
    amo: 'Opportunity',
    howMeasured: 'CDE data, acceptance records',
    whenMeasured: 'Quarterly',
    unit: '%',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'aiVerified', label: 'Đã kiểm tra và ký', unit: '%', digits: 0 }],
    adaptedFrom: 'Project records (CDE). Demo data only in this prototype.',
  },
  {
    id: '10',
    construct: 'Behaviour',
    nameVi: '% thời gian làm việc chuyển từ việc Category A sang việc Category C',
    nameEn: '% of working time shifted from Category A work to Category C work',
    pillars: ['P1', 'P3'],
    amo: 'Opportunity',
    howMeasured: 'Anonymous self-reported survey, aggregated',
    whenMeasured: 'Month 6',
    scheduledRounds: [6],
    unit: '% thời gian (tự báo cáo)',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'timeShift', label: 'Thời gian chuyển sang Category C (tự báo cáo)', unit: '%', digits: 1 }],
    adaptedFrom: 'Group-written self-report item. Self-reported, never used to evaluate individuals.',
  },
  {
    id: '11',
    construct: 'Behaviour',
    nameVi: 'Số việc Category A đã có Human–AI working rules chính thức (trên 17); JD đã cập nhật',
    nameEn: 'Number of Category A tasks with official Human–AI rules (out of 17); JD updated',
    pillars: ['P2'],
    amo: 'Opportunity',
    howMeasured: 'HR review',
    whenMeasured: 'Quarterly',
    unit: 'Số việc / 17',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'catARules', label: 'Việc Category A có quy tắc', unit: '/17', digits: 0 }],
    adaptedFrom: 'HR review records. Demo data only in this prototype.',
  },
  {
    id: '12',
    construct: 'Organisational outcome',
    nameVi: 'Tỷ lệ lỗi và làm lại hồ sơ nghiệm thu; thời gian hoàn thành hồ sơ thanh toán',
    nameEn: 'Error and rework rate of acceptance dossiers; time to complete payment dossiers',
    pillars: ['P2'],
    amo: 'Outcome',
    howMeasured: 'Project systems',
    whenMeasured: 'Quarterly',
    unit: '% và số ngày',
    direction: 'down',
    source: 'records',
    metrics: [
      { key: 'dossierRework', label: 'Hồ sơ phải làm lại', unit: '%', digits: 1 },
      { key: 'paymentDays', label: 'Ngày hoàn thành hồ sơ thanh toán', unit: ' ngày', digits: 0 },
    ],
    adaptedFrom: 'Project systems. Demo data only in this prototype.',
  },
  {
    id: '13',
    construct: 'Organisational outcome',
    nameVi: 'Tỷ lệ nghỉ việc; số kỹ sư chuyển đổi nội bộ thành công',
    nameEn: 'Attrition rate; number of engineers successfully transferred internally',
    pillars: ['P1'],
    amo: 'Outcome',
    howMeasured: 'HR data',
    whenMeasured: 'Month 12',
    unit: '% và số người',
    direction: 'neutral',
    source: 'records',
    metrics: [
      { key: 'attrition', label: 'Tỷ lệ nghỉ việc', unit: '%', digits: 1 },
      { key: 'transfers', label: 'Chuyển đổi nội bộ thành công', unit: ' người', digits: 0 },
    ],
    adaptedFrom: 'HR data, organisation level only. Demo data only in this prototype.',
    prototypeNote: 'Tỷ lệ nghỉ việc giảm là tốt; số người chuyển đổi nội bộ tăng là tốt.',
  },
  {
    id: 'S1',
    construct: 'Self-efficacy vs mastery',
    nameVi: 'Khoảng cách giữa mức tự tin kiểm tra AI và kết quả bài kiểm tra',
    nameEn: 'Gap between confidence and verification results',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Mean self-efficacy in verifying AI (0–100) minus verification pass rate (%)',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Điểm chênh lệch',
    direction: 'down',
    source: 'survey',
    metrics: [{ key: 'gap', label: 'Tự tin trừ tỷ lệ làm đúng', unit: ' điểm', digits: 0 }],
    adaptedFrom: 'Derived from indicators 1 and 2.',
    supplementary: true,
    prototypeNote: 'Số dương lớn nghĩa là tự tin hơn khả năng kiểm tra thực tế (rủi ro tự tin quá mức).',
  },
  {
    id: 'S2',
    construct: 'Time Dividend',
    nameVi: 'Số giờ tiết kiệm nhờ AI và số giờ dành để kiểm tra kết quả AI mỗi tuần (tự báo cáo)',
    nameEn: 'Self-reported hours saved and hours spent verifying (Time Dividend)',
    pillars: ['P3'],
    amo: 'Opportunity',
    howMeasured: 'Anonymous self-reported survey, aggregated',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Giờ/tuần (tự báo cáo)',
    direction: 'neutral',
    source: 'survey',
    metrics: [
      { key: 'hoursSaved', label: 'Giờ tiết kiệm', unit: ' giờ', digits: 1 },
      { key: 'hoursVerifying', label: 'Giờ kiểm tra AI', unit: ' giờ', digits: 1 },
    ],
    adaptedFrom: 'Group-written self-report item. Self-reported, never used to evaluate individuals.',
    supplementary: true,
  },
];
