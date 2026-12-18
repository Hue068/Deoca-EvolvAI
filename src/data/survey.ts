// Survey content: Likert items and verification exercises.
// Wording is "adapted from" the sources named in each item; the scales are NOT validated.

export type LikertScale = 'vitality' | 'learning' | 'clarity' | 'fairness';

export interface LikertItem {
  id: string;
  scale: LikertScale;
  text: string;
  /** Reverse-scored item: 1 becomes 5 when the scale mean is computed. */
  reverse?: boolean;
  source: string;
}

export const LIKERT_LABELS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];

export const LIKERT_ITEMS: LikertItem[] = [
  // Thriving: vitality (adapted from Porath et al. 2012)
  { id: 'vit1', scale: 'vitality', text: 'At work, I feel I have energy.', source: 'Adapted from Porath et al. (2012), vitality' },
  { id: 'vit2', scale: 'vitality', text: 'I feel alert and ready when I start the working day.', source: 'Adapted from Porath et al. (2012), vitality' },
  { id: 'vit3', scale: 'vitality', text: 'Recently I have often felt exhausted by my work.', reverse: true, source: 'Group-written item (reverse-scored)' },
  // Thriving: learning (adapted from Porath et al. 2012)
  { id: 'lrn1', scale: 'learning', text: 'I am learning new things at work.', source: 'Adapted from Porath et al. (2012), learning' },
  { id: 'lrn2', scale: 'learning', text: 'I feel I am developing and improving over time.', source: 'Adapted from Porath et al. (2012), learning' },
  { id: 'lrn3', scale: 'learning', text: 'My current work helps me build my skills.', source: 'Adapted from Porath et al. (2012), learning' },
  // Clarity of future role (hygiene factor, Herzberg)
  { id: 'clr1', scale: 'clarity', text: 'I understand how my role will change as the company uses AI.', source: 'Group-written questionnaire' },
  { id: 'clr2', scale: 'clarity', text: 'I know the company has a path for my position over the next 1–2 years.', source: 'Group-written questionnaire' },
  // Perceived fairness (Equity Theory)
  { id: 'fair1', scale: 'fairness', text: 'Opportunities to learn about AI are shared fairly among engineers.', source: 'Group-written questionnaire (Equity Theory)' },
  { id: 'fair2', scale: 'fairness', text: 'Engineers on site have the same chance to learn as engineers in the office.', source: 'Group-written questionnaire (Equity Theory)' },
  { id: 'fair3', scale: 'fairness', text: 'My effort to learn and apply AI is recognised fairly.', source: 'Group-written questionnaire (Equity Theory)' },
];

export interface SourceDoc {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface Exercise {
  id: string;
  title: string;
  /** Original data (measurements, test results) the engineer checks the AI draft against. Illustrative. */
  source: SourceDoc;
  intro: string;
  /** Lines of the AI-drafted document. Exactly one line disagrees with the source. */
  lines: string[];
  /** Index into lines of the planted error (fixed answer key). */
  answer: number;
  explanation: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'ex1',
    title: 'Exercise 1: Rebar acceptance record for a bridge deck',
    source: {
      title: 'On-site rebar inspection sheet, span 2',
      columns: ['Item checked', 'Design', 'Measured'],
      rows: [
        ['Main bar diameter', 'D16', 'D16'],
        ['Main bar spacing', '150 mm', '148–152 mm'],
        ['Concrete cover', '30 mm', '22–25 mm'],
        ['Main bars per metre', '7 bars', '7 bars'],
      ],
      note: 'Supervision consultant note: concrete cover not acceptable; re-fix spacers before acceptance.',
    },
    intro: 'Which line does not match the original data?',
    lines: [
      'Item: bridge deck reinforcement, span 2.',
      'Main bar diameter: design D16, measured D16. Pass.',
      'Main bar spacing: design 150 mm, measured 148–152 mm. Pass.',
      'Concrete cover: design 30 mm, measured 28–30 mm. Pass.',
      'Acceptance attended by: contractor and supervision consultant.',
    ],
    answer: 3,
    explanation:
      'The inspection sheet records a concrete cover of 22–25 mm and the consultant marked it as not acceptable. The AI copied it as 28–30 mm and wrote "Pass". If this record is signed, the faulty reinforcement will be hidden under poured concrete.',
  },
  {
    id: 'ex2',
    title: 'Exercise 2: C30 concrete quantity summary, pier T1',
    source: {
      title: 'Quantity confirmation from concrete delivery tickets',
      columns: ['Element', 'Delivery tickets', 'Volume (m³)'],
      rows: [
        ['Pier T1 footing', '6', '45'],
        ['Pier T1 column', '8', '60'],
        ['Pier T1 cap beam', '5', '38'],
        ['Total', '19', '143'],
      ],
    },
    intro: 'Which line does not match the original data?',
    lines: [
      'Pier T1 footing: 45 m³.',
      'Pier T1 column: 60 m³.',
      'Pier T1 cap beam: 48 m³.',
      'Total C30 concrete, pier T1: 153 m³.',
      'Basis: 19 concrete delivery tickets.',
    ],
    answer: 2,
    explanation:
      'The original record gives 38 m³ for the cap beam; the AI copied 48 m³. The AI total of 153 m³ adds up correctly from its own wrong figure, so the error is invisible unless you compare with the source (the correct total is 143 m³). This error would go straight into the payment dossier.',
  },
  {
    id: 'ex3',
    title: 'Exercise 3: Compaction test report',
    source: {
      title: 'Compaction test results, crushed-aggregate base, Km 12+000 – Km 12+500',
      columns: ['Location', 'Measured compaction K'],
      rows: [
        ['Km 12+100', '0.99'],
        ['Km 12+250', '0.98'],
        ['Km 12+400', '0.96'],
      ],
      note: 'Design requirement for this section: K ≥ 0.98.',
    },
    intro: 'Which line does not match the original data?',
    lines: [
      'Item: crushed-aggregate base course, Km 12+000 – Km 12+500.',
      'Number of test points: 3.',
      'Design requirement: K ≥ 0.98.',
      'Result: all 3 points meet the compaction requirement.',
      'Testing by: the project site laboratory.',
    ],
    answer: 3,
    explanation:
      'At Km 12+400 the compaction is K = 0.96, below the 0.98 requirement, so the report cannot say all 3 points pass. The section around Km 12+400 needs more rolling and a new test.',
  },
];
