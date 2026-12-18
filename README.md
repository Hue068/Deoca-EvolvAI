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
| `src/data/config.ts` | Minimum reporting size (5) and headcount per region (placeholder). |
| `src/data/types.ts` | The 2 user groups, the 3 illustrative regions (with the projects behind each) and which region counts as remote for rule 3. |
| `public/logo-deoca.png` | Company logo (also the favicon). |

## Privacy rules enforced in code

- No name, email, employee ID, timestamp, IP, device data or cookies. Responses live only in the browser's `localStorage`.
- `src/lib/privacy.ts`: no statistic for a filter cell with fewer than 5 responses, plus complementary
  suppression so a small group cannot be worked out by subtraction along any filter dimension.
- No page or export lists individual responses. The CSV export contains only aggregated cells that passed the size rule.
- No rankings or leaderboards. Self-reported time is labelled as self-reported.

## Limitations

- **Prototype, no backend.** Responses are stored in one browser's `localStorage`; results from different devices are not combined.
- **Demo data is fictional** (`src/data/demo.json`, ~200 generated responses across 3 regions) and organisation-level records
  (indicators 4, 9, 11, 12, 13) exist only in demo mode.
- **Scales are not validated.** Items are adapted from Bandura (2006), Porath et al. (2012) and a group-written questionnaire.
- Diagnostic-rule thresholds, the AMO mapping, headcounts, the region grouping and which region is "remote", the verification-exercise source documents and the choice of 10 survey tasks are assumptions of the prototype.
- Complementary suppression checks one filter dimension at a time; it does not cover every multi-dimension differencing attack.
- The survey asks every indicator at every round for simplicity; the cards note the planned schedule.

## Notes for the team (kept out of the site)

- **Language:** the whole interface is in English. Terms such as self-efficacy, thriving, baseline, Time Dividend,
  Category A/B/C and Human–AI working rules are kept as in the brief.
- **Regions instead of projects:** listing the 12 real projects in an anonymous survey would make small groups easier to
  identify, so the survey asks for one of 3 broad regions. The grouping (in `src/data/types.ts`) is illustrative, and
  the site uses no internal Deo Ca data.
- **Rule 3 is a draft** and is not in the Week 8 brief. The brief compares remote sites with the office; the survey
  has no office option, so the prototype compares the remote mountain/border region with the other regions. Like
  rules 1 and 2, it shows "Not enough data" when either side has fewer than 5 responses.
- **Indicator 3:** the Week 8 table says "colleague or champion". The survey asks "colleague or trainer" with two
  options, so the indicator shows the split between the two; it cannot show who learned from neither. Add a
  "self-taught" option if that is needed. Indicator 4 and rule 3 still say "champion", as in the brief.
- **Indicator 2:** the prototype uses 3 exercises inside the survey; in practice they would be graded at each learning
  round. The exercise documents and figures are illustrative.
- **Schedule:** the survey asks every item in every round for simplicity; the planned timing is in `indicators.ts`.
- **AMO mapping** for each indicator was assigned by the prototype author and should be checked against the proposal.
- **Survey length:** 41 questions (3 profile, 20 self-efficacy, 3 exercises, 11 statements, 4 time questions). No
  completion time is claimed because it has not been tested.
