import { describe, expect, it } from 'vitest';
import type { Location, SurveyResponse } from '../data/types';
import { evaluateRules } from './diagnostics';

const resp = (location: Location): SurveyResponse => ({
  group: 'user',
  location,
  round: 6,
  seUse: { '4.13': 50 },
  seVerify: { '4.13': 40 },
  exercises: { ex1: true },
  likert: { vit1: 4 },
  hoursSaved: 2,
  hoursVerifying: 1,
  timeShiftPct: 5,
  learnedFrom: 'colleague',
});

describe('diagnostic rule 3', () => {
  it('says "not enough data" instead of "not matched" when the remote region has fewer than 5 responses', () => {
    const data = [...Array.from({ length: 10 }, () => resp('south')), ...Array.from({ length: 2 }, () => resp('mountain'))];
    const r3 = evaluateRules(data, { round: 6, group: 'all', location: 'all' }).find((r) => r.rule.id === 'R3')!;
    expect(r3.state).toBe('insufficient');
  });

  it('evaluates once both sides have at least 5 responses', () => {
    const data = [...Array.from({ length: 30 }, () => resp('south')), ...Array.from({ length: 5 }, () => resp('mountain'))];
    const r3 = evaluateRules(data, { round: 6, group: 'all', location: 'all' }).find((r) => r.rule.id === 'R3')!;
    expect(r3.state).toBe('triggered');
  });
});
