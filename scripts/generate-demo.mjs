// Generates src/data/demo.json: ~200 FICTIONAL survey responses plus
// organisation-level demo records. Deterministic (seeded) so re-runs match.
// Illustrative only. Not Deo Ca data.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let seed = 20261218;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const noise = (amp) => (rand() * 2 - 1) * amp;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const SURVEY_TASK_IDS = ['4.13', '5.1', '6.4', '8.1', '7.1', '4.11', '9.2', '1.1', '6.1', '12.3'];
const LIKERT = {
  vitality: ['vit1', 'vit2', 'vit3'],
  learning: ['lrn1', 'lrn2', 'lrn3'],
  clarity: ['clr1', 'clr2'],
  fairness: ['fair1', 'fair2', 'fair3'],
};
const REVERSE = new Set(['vit3']);

// Responses per round and project. Remote projects (mountain/border) are
// deliberately low so diagnostic rule 3 has something to show.
const PROJECTS = {
  hcm_tl_mt: { remote: false, base: 8 },
  hcm_lt: { remote: false, base: 8 },
  dd_tl: { remote: true, base: 3 },
  hn_cl: { remote: true, base: 2 },
  qn_pk: { remote: true, base: 3 },
  dai_ngai: { remote: false, base: 7 },
  hoang_lien: { remote: true, base: 2 },
  vinh_tt: { remote: true, base: 3 },
  thanh_hoa: { remote: false, base: 7 },
  hcm_tdm_ct: { remote: false, base: 8 },
  mt_ct: { remote: false, base: 7 },
  hoa_xuan: { remote: false, base: 6 },
};
const PLAN = Object.fromEntries(
  [0, 6, 12].map((round, i) => [
    round,
    Object.fromEntries(Object.entries(PROJECTS).map(([id, p]) => [id, p.base + (p.remote ? 0 : i === 2 ? 1 : 0)])),
  ]),
);
// Internal answer profiles used to make the fictional data plausible.
const GROUP_CYCLE = ['non_user', 'basic', 'self_taught', 'non_user', 'basic', 'non_user', 'basic', 'self_taught'];
const step = { 0: 0, 6: 1, 12: 2 };

const P = {
  seUse: { non_user: [25, 15, 25], basic: [45, 10, 18], self_taught: [62, 5, 10] },
  seVerify: { non_user: [20, 14, 24], basic: [48, 10, 16], self_taught: [58, 6, 12] },
  pass: { non_user: [0.35, 0.1, 0.2], basic: [0.42, 0.06, 0.12], self_taught: [0.36, 0.06, 0.12] },
  // Non-users gain confidence but barely change behaviour (diagnostic rule 1).
  shift: { non_user: [0, 1, 2], basic: [0, 6, 12], self_taught: [0, 9, 15] },
  // Self-taught users change behaviour but vitality drops at month 12 (rule 2).
  vitality: { non_user: [3.3, 0, 0.05], basic: [3.3, 0.05, -0.3], self_taught: [3.5, 0, -0.45] },
  learning: { non_user: [3.1, 0.2, 0.4], basic: [3.2, 0.1, -0.1], self_taught: [3.6, 0.05, -0.1] },
  clarity: { non_user: [2.3, 0.2, 0.5], basic: [2.6, 0.3, 0.7], self_taught: [2.8, 0.3, 0.7] },
  fairness: { non_user: [2.9, 0.1, 0.3], basic: [3.0, 0.2, 0.4], self_taught: [3.2, 0.2, 0.4] },
  saved: { non_user: [0.5, 1.5, 2.5], basic: [2, 4, 5.5], self_taught: [4, 6, 7] },
  peer: { non_user: [0.4, 0.15, 0.2], basic: [0.45, 0.1, 0.15], self_taught: [0.6, 0.05, 0.1] }, // P(colleague), else trainer
};
const at = (arr, round) => {
  const s = step[round];
  return s === 0 ? arr[0] : arr[0] + arr[s];
};

const responses = [];
let k = 0;
for (const round of [0, 6, 12]) {
  for (const [location, count] of Object.entries(PLAN[round])) {
    for (let i = 0; i < count; i++) {
      const group = GROUP_CYCLE[k++ % GROUP_CYCLE.length];
      const siteFar = PROJECTS[location].remote;
      const seUse = {};
      const seVerify = {};
      for (const id of SURVEY_TASK_IDS) {
        seUse[id] = clamp(Math.round((at(P.seUse[group], round) + noise(15)) / 10) * 10, 0, 100);
        seVerify[id] = clamp(Math.round((at(P.seVerify[group], round) + noise(15)) / 10) * 10, 0, 100);
      }
      const pPass = at(P.pass[group], round) - (siteFar ? 0.05 : 0);
      const exercises = { ex1: rand() < pPass, ex2: rand() < pPass + 0.1, ex3: rand() < pPass + 0.05 };
      const likert = {};
      for (const [scale, items] of Object.entries(LIKERT)) {
        let target = at(P[scale][group], round);
        if (siteFar && (scale === 'fairness' || scale === 'clarity')) target -= 0.5;
        for (const id of items) {
          const v = clamp(Math.round(target + noise(0.9)), 1, 5);
          likert[id] = REVERSE.has(id) ? 6 - v : v;
        }
      }
      const saved = Math.max(0, Math.round((at(P.saved[group], round) + noise(1.5)) * 2) / 2);
      const verifying = Math.max(0, Math.round(saved * (0.3 + rand() * 0.2) * 2) / 2);
      const timeShiftPct = clamp(Math.round(at(P.shift[group], round) + noise(3)), 0, 60);
      responses.push({
        // Two groups in the survey; basic and self-taught profiles both answer "Đã dùng AI".
        group: group === 'non_user' ? 'non_user' : 'user',
        location,
        round,
        seUse,
        seVerify,
        exercises,
        likert,
        hoursSaved: saved,
        hoursVerifying: verifying,
        timeShiftPct,
        learnedFrom: rand() < at(P.peer[group], round) ? 'colleague' : 'trainer',
      });
    }
  }
}

const records = {
  quarters: ['Baseline', 'Quý 1', 'Quý 2', 'Quý 3', 'Quý 4'],
  championPracticesReused: [0, 3, 7, 12, 16],
  aiOutputVerifiedPct: [35, 48, 62, 74, 83],
  categoryATasksWithRules: [0, 3, 7, 11, 14],
  jdUpdated: [false, false, false, true, true],
  dossierReworkPct: [18, 16.5, 14, 12, 10.5],
  paymentDossierDays: [32, 30, 27, 25, 22],
  attritionPct: { baseline: 9.5, month12: 7.8 },
  internalTransfers: { baseline: 0, month12: 6 },
};

const out = {
  note: 'Dữ liệu minh họa, không phải dữ liệu của Deo Ca. Fictional responses generated by scripts/generate-demo.mjs.',
  responses,
  records,
};
const target = fileURLToPath(new URL('../src/data/demo.json', import.meta.url));
writeFileSync(target, JSON.stringify(out, null, 1) + '\n');
console.log(`Wrote ${responses.length} demo responses to ${target}`);
