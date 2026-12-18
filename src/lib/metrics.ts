import { HEADCOUNT_BY_LOCATION } from '../data/config';
import type { MetricKey } from '../data/indicators';
import { LIKERT_ITEMS, type LikertScale } from '../data/survey';
import type { Location, OrgRecords, Round, SurveyResponse } from '../data/types';
import { cellVisibility, selectResponses, type Filter } from './privacy';

const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function personScaleMean(r: SurveyResponse, scale: LikertScale): number | null {
  const vals = LIKERT_ITEMS.filter((i) => i.scale === scale)
    .map((i) => {
      const v = r.likert[i.id];
      if (typeof v !== 'number') return null;
      return i.reverse ? 6 - v : v;
    })
    .filter((v): v is number => v !== null);
  return mean(vals);
}

function personMean(rec: Record<string, number>): number | null {
  return mean(Object.values(rec).filter((v) => typeof v === 'number'));
}

const nonNull = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);

/** Raw (unsuppressed) computation. Only call through `surveyMetric`. */
function computeSurvey(rs: SurveyResponse[], key: MetricKey): number | null {
  switch (key) {
    case 'seUse':
      return mean(nonNull(rs.map((r) => personMean(r.seUse))));
    case 'seVerify':
      return mean(nonNull(rs.map((r) => personMean(r.seVerify))));
    case 'exercisePass': {
      const all = rs.flatMap((r) => Object.values(r.exercises));
      return all.length ? (100 * all.filter(Boolean).length) / all.length : null;
    }
    case 'learnedFromColleague':
      return rs.length ? (100 * rs.filter((r) => r.learnedFrom === 'colleague').length) / rs.length : null;
    case 'learnedFromTrainer':
      return rs.length ? (100 * rs.filter((r) => r.learnedFrom === 'trainer').length) / rs.length : null;
    case 'vitality':
    case 'learning':
    case 'clarity':
    case 'fairness':
      return mean(nonNull(rs.map((r) => personScaleMean(r, key))));
    case 'timeShift':
      return mean(rs.map((r) => r.timeShiftPct));
    case 'hoursSaved':
      return mean(rs.map((r) => r.hoursSaved));
    case 'hoursVerifying':
      return mean(rs.map((r) => r.hoursVerifying));
    case 'gap': {
      const se = computeSurvey(rs, 'seVerify');
      const pass = computeSurvey(rs, 'exercisePass');
      return se === null || pass === null ? null : se - pass;
    }
    default:
      return null;
  }
}

export interface CellValue {
  visible: boolean;
  n: number;
  value: number | null;
  reason?: 'too_few' | 'subtraction';
}

/** A survey statistic for one filter cell, already checked against the minimum-size rule. */
export function surveyMetric(responses: SurveyResponse[], f: Filter, key: MetricKey): CellValue {
  const vis = cellVisibility(responses, f);
  if (!vis.visible) return { visible: false, n: vis.n, value: null, reason: vis.reason };
  return { visible: true, n: vis.n, value: computeSurvey(selectResponses(responses, f), key) };
}

/** Organisation-level record series (no individuals, so no size rule applies). */
export function recordSeries(records: OrgRecords, key: MetricKey): { labels: string[]; values: number[] } | null {
  const q = records.quarters;
  switch (key) {
    case 'championPractices':
      return { labels: q, values: records.championPracticesReused };
    case 'aiVerified':
      return { labels: q, values: records.aiOutputVerifiedPct };
    case 'catARules':
      return { labels: q, values: records.categoryATasksWithRules };
    case 'dossierRework':
      return { labels: q, values: records.dossierReworkPct };
    case 'paymentDays':
      return { labels: q, values: records.paymentDossierDays };
    case 'attrition':
      return { labels: ['Baseline', 'Month 12'], values: [records.attritionPct.baseline, records.attritionPct.month12] };
    case 'transfers':
      return { labels: ['Baseline', 'Month 12'], values: [records.internalTransfers.baseline, records.internalTransfers.month12] };
    default:
      return null;
  }
}

export interface Participation {
  location: Location;
  n: number;
  headcount: number;
  /** Rate in %, or null when fewer than 5 responses (only the "under 5" message is shown). */
  rate: number | null;
}

/** Participation rate by location for one round (fixed order, never ranked). */
export function participationByLocation(responses: SurveyResponse[], round: Round, locations: Location[]): Participation[] {
  return locations.map((loc) => {
    const f: Filter = { round, group: 'all', location: loc };
    const vis = cellVisibility(responses, f);
    const headcount = HEADCOUNT_BY_LOCATION[loc];
    return { location: loc, n: vis.n, headcount, rate: vis.visible ? (100 * vis.n) / headcount : null };
  });
}

export function formatValue(v: number | null, digits: number, unit = ''): string {
  if (v === null || Number.isNaN(v)) return '–';
  return `${v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${unit}`;
}
