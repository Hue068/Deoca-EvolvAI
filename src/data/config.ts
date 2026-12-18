import type { Location } from './types';

/** Minimum number of responses before any statistic is shown. */
export const MIN_REPORTING_SIZE = 5;

/**
 * Eligible engineers per project, used only to compute participation rates.
 * PLACEHOLDER: illustrative numbers, replace with real headcount.
 */
export const HEADCOUNT_BY_LOCATION: Record<Location, number> = {
  hcm_tl_mt: 12,
  hcm_lt: 12,
  dd_tl: 15,
  hn_cl: 15,
  qn_pk: 15,
  dai_ngai: 12,
  hoang_lien: 15,
  vinh_tt: 15,
  thanh_hoa: 12,
  hcm_tdm_ct: 12,
  mt_ct: 12,
  hoa_xuan: 12,
};

export const STORAGE_KEY = 'hai-dashboard-responses-v1';
export const SOURCE_KEY = 'hai-dashboard-source-v1';
