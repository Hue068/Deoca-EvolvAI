import type { Location } from './types';

/** Minimum number of responses before any statistic is shown. */
export const MIN_REPORTING_SIZE = 5;

/**
 * Eligible engineers per work location, used only to compute participation rates.
 * PLACEHOLDER: illustrative numbers, replace with real headcount.
 */
export const HEADCOUNT_BY_LOCATION: Record<Location, number> = {
  office: 30,
  site_near: 25,
  site_far: 40,
};

export const STORAGE_KEY = 'hai-dashboard-responses-v1';
export const SOURCE_KEY = 'hai-dashboard-source-v1';
