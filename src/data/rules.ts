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
    condition: 'self-efficacy rises but behaviour does not change',
    meaning:
      'Engineers learned but cannot apply it, so the barrier is Opportunity (pillar 2: Human–AI working rules, accountability), not Ability.',
    action: 'Fix rules, tools and time before adding more training.',
    status: 'week8',
  },
  {
    id: 'R2',
    condition: 'behaviour changes but thriving falls',
    meaning: 'The programme is adding pressure.',
    action: 'Review the Time Dividend mechanism.',
    status: 'week8',
  },
  {
    id: 'R3',
    condition: 'after 3 months, participation at remote sites is lower than elsewhere',
    meaning: 'The programme is not reaching engineers at remote sites.',
    action: 'Add an on-site champion and shorter learning modules.',
    // Draft rule, not in the Week 8 brief. Compares the remote region with the other regions
    // because the survey no longer has an office option (see README).
    status: 'draft',
  },
];
