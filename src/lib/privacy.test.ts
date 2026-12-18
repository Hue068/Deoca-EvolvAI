import { describe, expect, it } from 'vitest';
import type { Location, SurveyResponse, UserGroup } from '../data/types';
import { surveyMetric } from './metrics';
import { cellVisibility, suppressedSiblings } from './privacy';
import { aggregatedRows } from './exportCsv';

function resp(group: UserGroup, location: Location, round: 0 | 6 | 12 = 6): SurveyResponse {
  return {
    group,
    location,
    round,
    seUse: { '4.13': 50 },
    seVerify: { '4.13': 40 },
    exercises: { ex1: true, ex2: false, ex3: true },
    likert: { vit1: 4 },
    hoursSaved: 3,
    hoursVerifying: 1,
    timeShiftPct: 5,
    learnedFrom: 'colleague',
  };
}
const many = (n: number, g: UserGroup, l: Location) => Array.from({ length: n }, () => resp(g, l));

describe('minimum reporting size', () => {
  it('hides a cell with fewer than 5 responses', () => {
    const data = [...many(4, 'basic', 'hcm_lt'), ...many(20, 'non_user', 'hcm_lt')];
    const v = cellVisibility(data, { round: 6, group: 'basic', location: 'hcm_lt' });
    expect(v.visible).toBe(false);
    expect(v.reason).toBe('too_few');
    expect(surveyMetric(data, { round: 6, group: 'basic', location: 'hcm_lt' }, 'seUse').value).toBeNull();
  });

  it('shows a cell with exactly 5 responses when no small group can be worked out', () => {
    const data = [...many(5, 'basic', 'hcm_lt'), ...many(6, 'non_user', 'hcm_lt')];
    const v = cellVisibility(data, { round: 6, group: 'basic', location: 'hcm_lt' });
    expect(v.visible).toBe(true);
    expect(surveyMetric(data, { round: 6, group: 'basic', location: 'hcm_lt' }, 'seUse').value).toBe(50);
  });

  it('hides a large cell when total minus that cell would reveal a group under 5', () => {
    // all = 13; non_user = 10 shown would let someone compute self_taught (3) by subtraction.
    const data = [...many(10, 'non_user', 'hcm_lt'), ...many(3, 'self_taught', 'hcm_lt')];
    const v = cellVisibility(data, { round: 6, group: 'non_user', location: 'all' });
    expect(v.visible).toBe(false);
    expect(v.reason).toBe('subtraction');
    // The overall cell is still fine to show.
    expect(cellVisibility(data, { round: 6, group: 'all', location: 'all' }).visible).toBe(true);
  });

  it('secondary suppression stops once the hidden part holds at least 5', () => {
    const counts = new Map<string, number>([['a', 3], ['b', 4], ['c', 20]]);
    expect([...suppressedSiblings(counts)].sort()).toEqual(['a', 'b']); // 3 + 4 = 7 >= 5
    const counts2 = new Map<string, number>([['a', 2], ['b', 8], ['c', 20]]);
    expect([...suppressedSiblings(counts2)].sort()).toEqual(['a', 'b']); // b added as secondary
    const counts3 = new Map<string, number>([['a', 0], ['b', 8], ['c', 20]]);
    expect(suppressedSiblings(counts3).size).toBe(0); // empty groups reveal nothing
  });

  it('CSV export contains only cells that pass the size rule', () => {
    const data = [...many(4, 'basic', 'hoang_lien'), ...many(30, 'non_user', 'hcm_lt')];
    const rows = aggregatedRows(data).slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(Number(r[3])).toBeGreaterThanOrEqual(5);
    expect(rows.some((r) => r[1] === 'basic')).toBe(false);
    expect(rows.some((r) => r[2] === 'hoang_lien')).toBe(false);
  });
});
