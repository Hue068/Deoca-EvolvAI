// Local storage of anonymous responses. Nothing leaves the browser.
// No cookies, no IP, no device fingerprint, no timestamps.
import { SOURCE_KEY, STORAGE_KEY } from '../data/config';
import demo from '../data/demo.json';
import type { DemoData, SurveyResponse } from '../data/types';

export type DataSourceMode = 'demo' | 'local';

export const DEMO = demo as unknown as DemoData;

export function loadLocalResponses(): SurveyResponse[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SurveyResponse[]) : [];
  } catch {
    return [];
  }
}

export function saveResponse(r: SurveyResponse): void {
  const all = loadLocalResponses();
  // Insert at a random position so storage order does not reveal who answered last.
  all.splice(Math.floor(Math.random() * (all.length + 1)), 0, r);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function clearLocalResponses(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function loadSourceMode(): DataSourceMode {
  return localStorage.getItem(SOURCE_KEY) === 'local' ? 'local' : 'demo';
}

export function saveSourceMode(m: DataSourceMode): void {
  localStorage.setItem(SOURCE_KEY, m);
}
