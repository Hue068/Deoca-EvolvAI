// Export of AGGREGATED cells only. Each row is a filter combination that passed the
// minimum-size rule. Individual responses are never exported.
import { INDICATORS } from '../data/indicators';
import { LOCATIONS, ROUNDS, USER_GROUPS, type SurveyResponse } from '../data/types';
import { surveyMetric } from './metrics';
import type { Filter } from './privacy';

export function aggregatedRows(responses: SurveyResponse[]): string[][] {
  const metrics = INDICATORS.filter((i) => i.source === 'survey').flatMap((i) =>
    i.metrics.map((m) => ({ ind: i.id, key: m.key, label: m.label })),
  );
  const header = ['round_month', 'user_group', 'location', 'n', ...metrics.map((m) => `${m.ind}_${m.key}`)];
  const rows: string[][] = [header];
  const rounds = ['all', ...ROUNDS.map((r) => r.id)] as Filter['round'][];
  const groups = ['all', ...USER_GROUPS.map((g) => g.id)] as Filter['group'][];
  const locs = ['all', ...LOCATIONS.map((l) => l.id)] as Filter['location'][];
  for (const round of rounds)
    for (const group of groups)
      for (const location of locs) {
        const f: Filter = { round, group, location };
        const cells = metrics.map((m) => surveyMetric(responses, f, m.key));
        if (!cells[0].visible) continue; // skip cells that fail the size rule
        rows.push([
          String(round),
          String(group),
          String(location),
          String(cells[0].n),
          ...cells.map((c) => (c.value === null ? '' : c.value.toFixed(2))),
        ]);
      }
  return rows;
}

export function toCsv(rows: string[][]): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadAggregatedCsv(responses: SurveyResponse[], filename: string): void {
  const blob = new Blob(['\ufeff' + toCsv(aggregatedRows(responses))], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
