import { HEADCOUNT_BY_LOCATION } from '../data/config';
import { RULES, THRESHOLDS, type DiagnosticRule } from '../data/rules';
import { LOCATIONS, type Round, type SurveyResponse } from '../data/types';
import { surveyMetric } from './metrics';
import { selectResponses, type Filter } from './privacy';

export type RuleState = 'triggered' | 'not_triggered' | 'insufficient';

export interface RuleResult {
  rule: DiagnosticRule;
  state: RuleState;
  evidence: string;
}

const fmt = (v: number, d = 0) => v.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (v: number, d = 0) => `${v >= 0 ? '+' : ''}${fmt(v, d)}`;

function delta(responses: SurveyResponse[], f: Filter, key: Parameters<typeof surveyMetric>[2]) {
  const now = surveyMetric(responses, f, key);
  const base = surveyMetric(responses, { ...f, round: 0 }, key);
  if (!now.visible || !base.visible || now.value === null || base.value === null) return null;
  return now.value - base.value;
}

function thrivingDelta(responses: SurveyResponse[], f: Filter) {
  const v = delta(responses, f, 'vitality');
  const l = delta(responses, f, 'learning');
  return v === null || l === null ? null : (v + l) / 2;
}

/**
 * Evaluates the diagnostic rules for one filter. Rules 1 and 2 compare the selected
 * round with baseline (month 0) for the same group and location; they only use
 * cells that pass the minimum-size rule.
 */
export function evaluateRules(responses: SurveyResponse[], f: Filter): RuleResult[] {
  const round: Round = f.round === 'all' ? 12 : f.round;
  const cell: Filter = { ...f, round };
  const results: RuleResult[] = [];
  const atBaseline = round === 0;

  // Rule 1
  {
    const rule = RULES[0];
    const seD = delta(responses, cell, 'seUse');
    const bD = delta(responses, cell, 'timeShift');
    if (atBaseline || seD === null || bD === null) {
      results.push({ rule, state: 'insufficient', evidence: atBaseline ? 'Cần một đợt đo sau baseline để so sánh.' : 'Chưa đủ dữ liệu (dưới 5 phản hồi ở đợt này hoặc ở baseline).' });
    } else {
      const triggered = seD >= THRESHOLDS.seRisePoints && bD < THRESHOLDS.behaviourChangePct;
      results.push({
        rule,
        state: triggered ? 'triggered' : 'not_triggered',
        evidence: `Self-efficacy (dùng AI) ${signed(seD)} điểm so với baseline; thời gian chuyển sang Category C ${signed(bD, 1)} điểm %.`,
      });
    }
  }

  // Rule 2
  {
    const rule = RULES[1];
    const bD = delta(responses, cell, 'timeShift');
    const tD = thrivingDelta(responses, cell);
    if (atBaseline || bD === null || tD === null) {
      results.push({ rule, state: 'insufficient', evidence: atBaseline ? 'Cần một đợt đo sau baseline để so sánh.' : 'Chưa đủ dữ liệu (dưới 5 phản hồi ở đợt này hoặc ở baseline).' });
    } else {
      const triggered = bD >= THRESHOLDS.behaviourChangePct && tD <= THRESHOLDS.thrivingFall;
      results.push({
        rule,
        state: triggered ? 'triggered' : 'not_triggered',
        evidence: `Thời gian chuyển sang Category C ${signed(bD, 1)} điểm %; thriving (vitality và learning) ${signed(tD, 2)} trên thang 1–5.`,
      });
    }
  }

  // Rule 3 (draft): participation, so it looks at all user groups for the round.
  {
    const rule = RULES[2];
    if (round < THRESHOLDS.remoteRuleFromRound) {
      results.push({ rule, state: 'insufficient', evidence: 'Quy tắc này áp dụng từ đợt đo sau 3 tháng (tháng 6 trở đi).' });
    } else {
      const rate = (remote: boolean) => {
        const locs = LOCATIONS.filter((l) => l.remote === remote);
        const n = selectResponses(responses, { round, group: 'all', location: 'all' }).filter((r) =>
          locs.some((l) => l.id === r.location),
        ).length;
        const headcount = locs.reduce((s, l) => s + HEADCOUNT_BY_LOCATION[l.id], 0);
        return { n, rate: n / headcount };
      };
      const others = rate(false);
      const far = rate(true);
      const triggered = far.rate < others.rate;
      // Only the comparison is shown; each rate itself obeys the size rule.
      const text = (x: { n: number; rate: number }) => (x.n >= 5 ? `${fmt(100 * x.rate)}%` : 'chưa đủ 5 phản hồi để hiển thị tỷ lệ');
      results.push({
        rule,
        state: triggered ? 'triggered' : 'not_triggered',
        evidence: `Tỷ lệ tham gia đợt tháng ${round}: các dự án vùng xa ${text(far)}, các dự án còn lại ${text(others)}.`,
      });
    }
  }
  return results;
}
