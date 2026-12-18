# Human–AI Transition Indicators Dashboard (prototype)

A small web prototype for the **Human–AI Career Transition Programme** proposed for Deo Ca Group
(technical engineers, transport infrastructure). Engineers answer an anonymous pulse survey; the site
shows aggregated results for the programme's indicators.

> **Prototype with illustrative demo data.** It is not a production system and contains no real Deo Ca data.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm test           # unit tests (minimum-size rule, CSV export)
npm run generate-demo   # regenerate src/data/demo.json (seeded, fictional)
```

Deploy on Vercel: import the repo, framework "Vite", build `npm run build`, output `dist` (see `vercel.json`).
Routing uses `#/…` hashes, so no rewrite rules are needed.

## Where to edit

| File | What |
| --- | --- |
| `src/data/indicators.ts` | The 13 indicators of the Week 8 table (+ 2 supplementary views). Single source of truth for cards and the About page. |
| `src/data/rules.ts` | The 3 diagnostic rules and their numeric thresholds. |
| `src/data/tasks.ts` | All 61 tasks with Category A/B/C/Mixed, and `SURVEY_TASK_IDS` (which tasks the survey asks about). |
| `src/data/survey.ts` | Likert items and the 3 verification exercises (answer key). |
| `src/data/config.ts` | Minimum reporting size (5) and headcount per project (placeholder). |
| `src/data/types.ts` | User groups, the 12 projects (work locations) and which ones count as remote for rule 3. |
| `public/logo-deoca.png` | Company logo (also the favicon). |

## Privacy rules enforced in code

- No name, email, employee ID, timestamp, IP, device data or cookies. Responses live only in the browser's `localStorage`.
- `src/lib/privacy.ts`: no statistic for a filter cell with fewer than 5 responses, plus complementary
  suppression so a small group cannot be worked out by subtraction along any filter dimension.
- No page or export lists individual responses. The CSV export contains only aggregated cells that passed the size rule.
- No rankings or leaderboards. Self-reported time is labelled as self-reported.

## Limitations

- **Prototype, no backend.** Responses are stored in one browser's `localStorage`; results from different devices are not combined.
- **Demo data is fictional** (`src/data/demo.json`, ~200 generated responses across 12 projects) and organisation-level records
  (indicators 4, 9, 11, 12, 13) exist only in demo mode.
- **Scales are not validated.** Items are adapted from Bandura (2006), Porath et al. (2012) and a group-written questionnaire.
- Diagnostic-rule thresholds, the AMO mapping, headcounts, which projects are "remote", the verification-exercise source documents and the choice of 10 survey tasks are assumptions of the prototype.
- Complementary suppression checks one filter dimension at a time; it does not cover every multi-dimension differencing attack.
- The survey asks every indicator at every round for simplicity; the cards note the planned schedule.
