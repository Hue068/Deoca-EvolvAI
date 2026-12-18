// Minimum reporting size and complementary suppression.
//
// A statistic for a filter cell is shown only if:
//  1. the cell has at least MIN_REPORTING_SIZE responses, and
//  2. the cell is not suppressed along any filter dimension. Along each fixed
//     dimension we look at the cell's siblings (same other filters, every value of
//     that dimension). Siblings with 1–4 responses are suppressed. If the suppressed
//     siblings together hold 1–4 responses, someone could work them out by
//     subtracting the shown siblings from the total, so the smallest shown sibling
//     is suppressed too, and so on until the hidden part holds 0 or at least 5.

import { MIN_REPORTING_SIZE } from '../data/config';
import type { Location, Round, SurveyResponse, UserGroup } from '../data/types';
import { LOCATIONS, ROUNDS, USER_GROUPS } from '../data/types';

export interface Filter {
  round: Round | 'all';
  group: UserGroup | 'all';
  location: Location | 'all';
}

type Dim = keyof Filter;

const DIM_VALUES: Record<Dim, (string | number)[]> = {
  round: ROUNDS.map((r) => r.id),
  group: USER_GROUPS.map((g) => g.id),
  location: LOCATIONS.map((l) => l.id),
};

export function matches(r: SurveyResponse, f: Filter): boolean {
  return (
    (f.round === 'all' || r.round === f.round) &&
    (f.group === 'all' || r.group === f.group) &&
    (f.location === 'all' || r.location === f.location)
  );
}

export function selectResponses(responses: SurveyResponse[], f: Filter): SurveyResponse[] {
  return responses.filter((r) => matches(r, f));
}

/**
 * Returns which sibling values are suppressed along one dimension, given the
 * counts of every sibling. Exported for testing.
 */
export function suppressedSiblings(counts: Map<string | number, number>, min = MIN_REPORTING_SIZE): Set<string | number> {
  const hidden = new Set<string | number>();
  for (const [k, n] of counts) if (n > 0 && n < min) hidden.add(k);
  const hiddenTotal = () => [...hidden].reduce<number>((s, k) => s + (counts.get(k) ?? 0), 0);
  while (hidden.size > 0) {
    const total = hiddenTotal();
    if (total === 0 || total >= min) break;
    // Secondary suppression: hide the smallest sibling still shown.
    const candidates = [...counts.entries()].filter(([k, n]) => n > 0 && !hidden.has(k)).sort((a, b) => a[1] - b[1]);
    if (candidates.length === 0) break;
    hidden.add(candidates[0][0]);
  }
  return hidden;
}

export interface Visibility {
  visible: boolean;
  n: number;
  reason?: 'too_few' | 'subtraction';
}

export function cellVisibility(responses: SurveyResponse[], f: Filter, min = MIN_REPORTING_SIZE): Visibility {
  const n = selectResponses(responses, f).length;
  if (n < min) return { visible: false, n, reason: 'too_few' };
  for (const dim of Object.keys(DIM_VALUES) as Dim[]) {
    if (f[dim] === 'all') continue;
    const counts = new Map<string | number, number>();
    for (const v of DIM_VALUES[dim]) {
      counts.set(v, selectResponses(responses, { ...f, [dim]: v } as Filter).length);
    }
    if (suppressedSiblings(counts, min).has(f[dim] as string | number)) {
      return { visible: false, n, reason: 'subtraction' };
    }
  }
  return { visible: true, n };
}

export const HIDDEN_TEXT = 'Fewer than 5 responses, not shown';
