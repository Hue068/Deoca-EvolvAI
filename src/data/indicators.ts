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
  /** Indicator wording, from the Week 8 table. */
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
  /** Short reading note shown on the card. */
  note?: string;
}

export const PILLARS: Record<Pillar, string> = {
  P1: 'P1 Career transition',
  P2: 'P2 Human–AI working rules',
  P3: 'P3 Differentiated learning and Time Dividend',
};

export const INDICATORS: Indicator[] = [
  {
    id: '1',
    construct: 'Self-efficacy',
    nameEn: 'Confidence score in using and verifying AI, by user group',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Scaled survey, before and after',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Score 0–100',
    direction: 'up',
    source: 'survey',
    metrics: [
      { key: 'seUse', label: 'Using AI', unit: '/100', digits: 0 },
      { key: 'seVerify', label: 'Verifying AI output', unit: '/100', digits: 0 },
    ],
    adaptedFrom: 'Adapted from Bandura (2006), Guide for constructing self-efficacy scales: 0–100 scale in steps of 10, "can do" wording.',
  },
  {
    id: '2',
    construct: 'Self-efficacy (mastery experience)',
    nameEn: 'Success rate on verification exercises for Category A work',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Graded practical exercise',
    whenMeasured: 'Each learning round',
    scheduledRounds: [0, 6, 12],
    unit: '%',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'exercisePass', label: 'Exercises passed', unit: '%', digits: 0 }],
    adaptedFrom: 'Group-written exercises with a fixed answer key.',
  },
  {
    id: '3',
    construct: 'Observational learning',
    nameEn: '% of engineers who say they learned AI use mainly from a colleague, versus from a trainer',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Survey',
    whenMeasured: 'Month 6',
    scheduledRounds: [6],
    unit: '%',
    direction: 'up',
    source: 'survey',
    metrics: [
      { key: 'learnedFromColleague', label: 'Learned mainly from a colleague', unit: '%', digits: 0 },
      { key: 'learnedFromTrainer', label: 'Learned mainly from a trainer', unit: '%', digits: 0 },
    ],
    adaptedFrom: 'Group-written questionnaire (Bandura, observational learning).',
  },
  {
    id: '4',
    construct: 'Observational learning',
    nameEn: 'Number of tools or practices shared by champions and reused by others',
    pillars: ['P3'],
    amo: 'Opportunity',
    howMeasured: 'Mentor records',
    whenMeasured: 'Quarterly',
    unit: 'Count',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'championPractices', label: 'Practices reused', unit: '', digits: 0 }],
    adaptedFrom: 'Mentor records (no scale).',
  },
  {
    id: '5',
    construct: 'Thriving: vitality',
    nameEn: 'Energy level, not burnt out',
    pillars: ['P1', 'P2', 'P3'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Scale 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'vitality', label: 'Vitality', unit: '/5', digits: 2 }],
    adaptedFrom: 'Adapted from Porath et al. (2012), thriving at work (vitality), plus one group-written reverse item.',
  },
  {
    id: '6',
    construct: 'Thriving: learning',
    nameEn: 'Feeling of learning and developing at work',
    pillars: ['P3'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Scale 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'learning', label: 'Learning', unit: '/5', digits: 2 }],
    adaptedFrom: 'Adapted from Porath et al. (2012), thriving at work (learning).',
  },
  {
    id: '7',
    construct: 'Motivation (hygiene, Herzberg)',
    nameEn: 'Clarity about the future role (job security)',
    pillars: ['P1'],
    amo: 'Motivation',
    howMeasured: 'Survey',
    whenMeasured: 'Months 6, 12',
    scheduledRounds: [6, 12],
    unit: 'Scale 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'clarity', label: 'Clarity of future role', unit: '/5', digits: 2 }],
    adaptedFrom: 'Group-written questionnaire (Herzberg hygiene factor).',
  },
  {
    id: '8',
    construct: 'Equity (Equity Theory)',
    nameEn: 'Perceived fairness of learning opportunity and recognition, split by user group and by region',
    pillars: ['P1', 'P3'],
    amo: 'Motivation',
    howMeasured: 'Survey, split by group',
    whenMeasured: 'Month 12',
    scheduledRounds: [12],
    unit: 'Scale 1–5',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'fairness', label: 'Perceived fairness', unit: '/5', digits: 2 }],
    adaptedFrom: 'Group-written questionnaire (Adams, Equity Theory).',
  },
  {
    id: '9',
    construct: 'Behaviour',
    nameEn: '% of AI output verified and signed according to procedure',
    pillars: ['P2'],
    amo: 'Opportunity',
    howMeasured: 'CDE data, acceptance records',
    whenMeasured: 'Quarterly',
    unit: '%',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'aiVerified', label: 'Verified and signed', unit: '%', digits: 0 }],
    adaptedFrom: 'Project records (CDE). Demo data only in this prototype.',
  },
  {
    id: '10',
    construct: 'Behaviour',
    nameEn: '% of working time shifted from Category A work to Category C work',
    pillars: ['P1', 'P3'],
    amo: 'Opportunity',
    howMeasured: 'Anonymous self-reported survey, aggregated',
    whenMeasured: 'Month 6',
    scheduledRounds: [6],
    unit: '% of time (self-reported)',
    direction: 'up',
    source: 'survey',
    metrics: [{ key: 'timeShift', label: 'Time shifted to Category C (self-reported)', unit: '%', digits: 1 }],
    adaptedFrom: 'Group-written self-report item. Self-reported, never used to evaluate individuals.',
  },
  {
    id: '11',
    construct: 'Behaviour',
    nameEn: 'Number of Category A tasks with official Human–AI rules (out of 17); JD updated',
    pillars: ['P2'],
    amo: 'Opportunity',
    howMeasured: 'HR review',
    whenMeasured: 'Quarterly',
    unit: 'Tasks out of 17',
    direction: 'up',
    source: 'records',
    metrics: [{ key: 'catARules', label: 'Category A tasks with rules', unit: '/17', digits: 0 }],
    adaptedFrom: 'HR review records. Demo data only in this prototype.',
  },
  {
    id: '12',
    construct: 'Organisational outcome',
    nameEn: 'Error and rework rate of acceptance dossiers; time to complete payment dossiers',
    pillars: ['P2'],
    amo: 'Outcome',
    howMeasured: 'Project systems',
    whenMeasured: 'Quarterly',
    unit: '% and days',
    direction: 'down',
    source: 'records',
    metrics: [
      { key: 'dossierRework', label: 'Dossiers reworked', unit: '%', digits: 1 },
      { key: 'paymentDays', label: 'Days to complete a payment dossier', unit: ' days', digits: 0 },
    ],
    adaptedFrom: 'Project systems. Demo data only in this prototype.',
  },
  {
    id: '13',
    construct: 'Organisational outcome',
    nameEn: 'Attrition rate; number of engineers successfully transferred internally',
    pillars: ['P1'],
    amo: 'Outcome',
    howMeasured: 'HR data',
    whenMeasured: 'Month 12',
    unit: '% and people',
    direction: 'neutral',
    source: 'records',
    metrics: [
      { key: 'attrition', label: 'Attrition rate', unit: '%', digits: 1 },
      { key: 'transfers', label: 'Successful internal transfers', unit: '', digits: 0 },
    ],
    adaptedFrom: 'HR data, organisation level only. Demo data only in this prototype.',
    note: 'Lower attrition is better; more internal transfers is better.',
  },
  {
    id: 'S1',
    construct: 'Self-efficacy vs mastery',
    nameEn: 'Gap between confidence and verification results',
    pillars: ['P3'],
    amo: 'Ability',
    howMeasured: 'Mean self-efficacy in verifying AI (0–100) minus verification pass rate (%)',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Points',
    direction: 'down',
    source: 'survey',
    metrics: [{ key: 'gap', label: 'Confidence minus pass rate', unit: ' pts', digits: 0 }],
    adaptedFrom: 'Derived from indicators 1 and 2.',
    supplementary: true,
    note: 'A large positive gap means engineers feel more confident than their verification results support (overconfidence risk).',
  },
  {
    id: 'S2',
    construct: 'Time Dividend',
    nameEn: 'Self-reported hours saved and hours spent verifying (Time Dividend)',
    pillars: ['P3'],
    amo: 'Opportunity',
    howMeasured: 'Anonymous self-reported survey, aggregated',
    whenMeasured: 'Months 0, 6, 12',
    scheduledRounds: [0, 6, 12],
    unit: 'Hours per week (self-reported)',
    direction: 'neutral',
    source: 'survey',
    metrics: [
      { key: 'hoursSaved', label: 'Hours saved', unit: ' h', digits: 1 },
      { key: 'hoursVerifying', label: 'Hours verifying AI', unit: ' h', digits: 1 },
    ],
    adaptedFrom: 'Group-written self-report item. Self-reported, never used to evaluate individuals.',
    supplementary: true,
  },
];
