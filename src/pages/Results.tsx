import { useMemo, useState } from 'react';
import { MiniBars, PairedBars, type BarDatum } from '../components/Charts';
import { MIN_REPORTING_SIZE } from '../data/config';
import { INDICATORS, PILLARS, type Indicator, type MetricDef } from '../data/indicators';
import { THRESHOLDS } from '../data/rules';
import { LOCATIONS, ROUNDS, USER_GROUPS, type OrgRecords, type Round, type SurveyResponse } from '../data/types';
import { evaluateRules, type RuleResult } from '../lib/diagnostics';
import { downloadAggregatedCsv } from '../lib/exportCsv';
import { formatValue, participationByLocation, recordSeries, surveyMetric } from '../lib/metrics';
import { HIDDEN_TEXT, type Filter } from '../lib/privacy';
import { clearLocalResponses, DEMO, loadLocalResponses, type DataSourceMode } from '../lib/store';

const ROUND_SHORT: Record<Round, string> = { 0: 'Baseline', 6: 'Month 6', 12: 'Month 12' };
/** Overconfidence flag on the gap view: self-efficacy minus pass rate, in points. */
const GAP_ATTENTION = 20;

const hiddenLabel = (reason?: string) => (reason === 'subtraction' ? 'Hidden so a group under 5 cannot be worked out' : HIDDEN_TEXT);

export default function Results() {
  // Always open on the illustrative data, so a first-time visitor sees a filled dashboard.
  const [mode, setMode] = useState<DataSourceMode>('demo');
  const [localVersion, setLocalVersion] = useState(0);
  const [filter, setFilter] = useState<Filter>({ round: 12, group: 'all', location: 'all' });

  const responses: SurveyResponse[] = useMemo(() => (mode === 'demo' ? DEMO.responses : loadLocalResponses()), [mode, localVersion]);
  const records: OrgRecords | null = mode === 'demo' ? DEMO.records : null;

  const round = filter.round === 'all' ? 12 : filter.round;
  const cell: Filter = { ...filter, round };
  const diagnostics = evaluateRules(responses, cell);
  const groupScan = USER_GROUPS.map((g) => ({ group: g, results: evaluateRules(responses, { ...cell, group: g.id }) }));

  return (
    <div className="page">
      {mode === 'demo' ? (
        <div className="demo-banner" role="status">
          <span className="demo-badge">Illustrative</span>
          <strong>Illustrative data, not Deo Ca data.</strong>
          <span> {DEMO.responses.length} fictional responses to show how the dashboard works.</span>
        </div>
      ) : (
        <div className="demo-banner local" role="status">
          <strong>Data on this device only.</strong>
          <span>
            {' '}
            These are the answers saved in this browser on this device. Nothing is sent to a server, so this mode cannot be
            used for a real survey: answers from other devices are not included.
          </span>
        </div>
      )}
      <div className="results-head">
        <h1>
          Aggregated results {mode === 'demo' && <span className="demo-badge">Illustrative</span>}
        </h1>
        <div className="source-toggle" role="group" aria-label="Data source">
          <button type="button" className={`btn ${mode === 'demo' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={mode === 'demo'} onClick={() => setMode('demo')}>
            Illustrative data
          </button>
          <button type="button" className={`btn ${mode === 'local' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={mode === 'local'} onClick={() => setMode('local')}>
            Answers saved on this device
          </button>
        </div>
      </div>
      <p className="muted small">
        "Answers saved on this device" shows only the surveys completed in this browser. They are stored locally and never
        sent anywhere.
      </p>

      <p className="muted">
        Using {responses.length} responses. Any figure based on fewer than {MIN_REPORTING_SIZE} responses is hidden. Change vs
        baseline compares the same group and region.
      </p>

      <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filters">
        <div className="field">
          <label htmlFor="f-round">Measurement round</label>
          <select id="f-round" value={String(filter.round)} onChange={(e) => setFilter({ ...filter, round: Number(e.target.value) as Round })}>
            {ROUNDS.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-group">User group</label>
          <select id="f-group" value={filter.group} onChange={(e) => setFilter({ ...filter, group: e.target.value as Filter['group'] })}>
            <option value="all">All groups</option>
            {USER_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-loc">Region</label>
          <select id="f-loc" value={filter.location} onChange={(e) => setFilter({ ...filter, location: e.target.value as Filter['location'] })}>
            <option value="all">All regions</option>
            {LOCATIONS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>
        <div className="field export">
          <button type="button" className="btn btn-secondary" onClick={() => downloadAggregatedCsv(responses, `aggregated-results-${mode}.csv`)}>
            Download aggregated CSV
          </button>
        </div>
      </form>

      <section aria-labelledby="diag-title" className="panel">
        <h2 id="diag-title">Diagnostic rules</h2>
        <p className="muted">
          Reads the results for the current filter ({ROUND_SHORT[round]} vs baseline) and suggests an action. Thresholds:
          self-efficacy rises by {THRESHOLDS.seRisePoints}+ points, behaviour changes by {THRESHOLDS.behaviourChangePct}+
          percentage points, thriving falls by {Math.abs(THRESHOLDS.thrivingFall)}+ points.
        </p>
        <RuleList results={diagnostics} />
        <details className="group-scan">
          <summary>Show rules 1 and 2 for each user group</summary>
          {groupScan.map(({ group, results }) => (
            <div key={group.id} className="scan-block">
              <h3>{group.label}</h3>
              <RuleList results={results.slice(0, 2)} compact />
            </div>
          ))}
        </details>
      </section>

      <section aria-labelledby="gap-title" className="panel">
        <h2 id="gap-title">Confidence vs verification gap</h2>
        <p className="muted">
          Self-efficacy in verifying AI output (0–100) next to the verification exercise pass rate (%), {ROUND_SHORT[round]},
          region: {filter.location === 'all' ? 'all' : LOCATIONS.find((l) => l.id === filter.location)?.label}. A gap of{' '}
          {GAP_ATTENTION}+ points is flagged as an overconfidence risk.
        </p>
        <PairedBars
          rows={[{ id: 'all' as const, label: 'All groups' }, ...USER_GROUPS.map((g) => ({ id: g.id, label: g.label }))].map((g) => {
            const f: Filter = { ...cell, group: g.id };
            const se = surveyMetric(responses, f, 'seVerify');
            const pass = surveyMetric(responses, f, 'exercisePass');
            const a = se.visible ? se.value : null;
            const b = pass.visible ? pass.value : null;
            return { label: g.label, a, b, attention: a !== null && b !== null && a - b >= GAP_ATTENTION, hiddenText: hiddenLabel(se.reason) };
          })}
        />
      </section>

      <section aria-labelledby="part-title" className="panel">
        <h2 id="part-title">Participation by region, {ROUND_SHORT[round]}</h2>
        <p className="muted">Responses divided by the number of eligible engineers in each region. Fixed order, not a ranking.</p>
        <Participation responses={responses} round={round} />
      </section>

      <h2 className="section-title">Indicators</h2>
      <div className="cards">
        {INDICATORS.map((ind) =>
          ind.source === 'survey' ? (
            <SurveyCard key={ind.id} ind={ind} responses={responses} filter={cell} />
          ) : (
            <RecordCard key={ind.id} ind={ind} records={records} />
          ),
        )}
      </div>

      <DataRules />

      {mode === 'local' && responses.length > 0 && (
        <p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (window.confirm('Delete all answers saved in this browser?')) {
                clearLocalResponses();
                setLocalVersion((v) => v + 1);
              }
            }}
          >
            Delete answers saved on this device
          </button>
        </p>
      )}
    </div>
  );
}

function RuleList({ results, compact }: { results: RuleResult[]; compact?: boolean }) {
  return (
    <ul className={`rules${compact ? ' compact' : ''}`}>
      {results.map((r) => (
        <li key={r.rule.id} className={`rule rule-${r.state}`}>
          <div className="rule-head">
            <span className="rule-badge">
              {r.state === 'triggered' ? '⚠ Action needed' : r.state === 'not_triggered' ? '✓ Not matched' : '… Not enough data'}
            </span>
            <strong>
              Rule {r.rule.id.slice(1)}: If {r.rule.condition}
            </strong>
          </div>
          <p className="rule-evidence">{r.evidence}</p>
          {r.state === 'triggered' && (
            <p className="rule-action">
              {!compact && <>{r.rule.meaning} </>}
              <strong>Action: {r.rule.action}</strong>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function Participation({ responses, round }: { responses: SurveyResponse[]; round: Round }) {
  const rows = participationByLocation(responses, round, LOCATIONS.map((l) => l.id));
  const others = rows.filter((r) => !LOCATIONS.find((l) => l.id === r.location)!.remote);
  const othersN = others.reduce((a, r) => a + r.n, 0);
  const othersRate = othersN >= MIN_REPORTING_SIZE ? (100 * othersN) / others.reduce((a, r) => a + r.headcount, 0) : null;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Participation</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const loc = LOCATIONS.find((l) => l.id === r.location)!;
            const low = loc.remote && r.rate !== null && othersRate !== null && r.rate < othersRate;
            return (
              <tr key={r.location}>
                <th scope="row">{loc.label}</th>
                <td>
                  {r.rate === null ? (
                    <span className="muted">{HIDDEN_TEXT}</span>
                  ) : (
                    <span className="bar-cell">
                      <span className={`hbar ${low ? 'red' : 'navy'}`} style={{ width: `${Math.min(100, r.rate) * 2}px` }} />
                      <span>{formatValue(r.rate, 0, '%')}</span>
                    </span>
                  )}
                </td>
                <td>{low ? <span className="attention-text">⚠ Lower than the other regions ({formatValue(othersRate, 0, '%')}), see rule 3</span> : ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function maxFor(m: MetricDef): number {
  if (m.unit === '/100' || m.unit === '%') return 100;
  if (m.unit === '/5') return 5;
  return 0;
}

function changeText(delta: number, digits: number, unit: string, direction: Indicator['direction']) {
  const sign = delta > 0 ? '+' : '';
  const word =
    direction === 'neutral' || delta === 0 ? '' : (delta > 0) === (direction === 'up') ? ' (improving)' : ' (worsening)';
  return `${sign}${formatValue(delta, digits, unit === '%' ? ' pp' : unit === '/100' ? ' pts' : unit === '/5' ? '' : unit)} vs baseline${word}`;
}

function CardHead({ ind }: { ind: Indicator }) {
  return (
    <header className="card-head">
      <p className="card-kicker">
        {ind.supplementary ? 'Supplementary' : `Indicator ${ind.id}`} · {ind.construct}
      </p>
      <h3>{ind.nameEn}</h3>
      <p className="tags">
        {ind.pillars.map((p) => (
          <span key={p} className="tag" title={PILLARS[p]}>{p}</span>
        ))}
        <span className="tag">AMO: {ind.amo}</span>
        <span className="tag">Measured: {ind.whenMeasured}</span>
      </p>
    </header>
  );
}

function SurveyCard({ ind, responses, filter }: { ind: Indicator; responses: SurveyResponse[]; filter: Filter }) {
  const round = filter.round as Round;
  return (
    <article className="card">
      <CardHead ind={ind} />
      {ind.metrics.map((m) => {
        const now = surveyMetric(responses, filter, m.key);
        const base = surveyMetric(responses, { ...filter, round: 0 }, m.key);
        const series: BarDatum[] = ROUNDS.map((r) => {
          const c = surveyMetric(responses, { ...filter, round: r.id }, m.key);
          return {
            label: ROUND_SHORT[r.id],
            value: c.visible ? c.value : null,
            hiddenText: '<5',
            kind: r.id === 0 ? 'baseline' : 'main',
            highlight: r.id === round,
          };
        });
        const max = maxFor(m) || Math.max(1, ...series.map((s) => s.value ?? 0)) * 1.2;
        return (
          <div className="metric" key={m.key}>
            <p className="metric-label">{m.label}</p>
            {now.visible ? (
              <>
                <p className="metric-value">{formatValue(now.value, m.digits, m.unit)}</p>
                <p className="metric-change">
                  {round === 0
                    ? 'This is the baseline round'
                    : base.visible && now.value !== null && base.value !== null
                      ? changeText(now.value - base.value, m.digits, m.unit, ind.direction)
                      : `Baseline: ${hiddenLabel(base.reason)}`}
                </p>
              </>
            ) : (
              <p className="metric-hidden">{hiddenLabel(now.reason)}</p>
            )}
            <MiniBars data={series} max={max} digits={m.digits} title={`${m.label} by measurement round`} />
          </div>
        );
      })}
      {ind.id === '10' || ind.id === 'S2' ? <p className="note">Self-reported; never used to evaluate individuals.</p> : null}
      {ind.note && <p className="note">{ind.note}</p>}
    </article>
  );
}

function RecordCard({ ind, records }: { ind: Indicator; records: OrgRecords | null }) {
  return (
    <article className="card">
      <CardHead ind={ind} />
      {!records ? (
        <p className="metric-hidden">No record data. This indicator comes from {ind.howMeasured} and exists only in the illustrative data.</p>
      ) : (
        ind.metrics.map((m) => {
          const s = recordSeries(records, m.key);
          if (!s) return null;
          const last = s.values[s.values.length - 1];
          const first = s.values[0];
          const max = m.unit === '%' ? 100 : m.unit === '/17' ? 17 : Math.max(...s.values) * 1.2;
          return (
            <div className="metric" key={m.key}>
              <p className="metric-label">{m.label}</p>
              <p className="metric-value">{formatValue(last, m.digits, m.unit)}</p>
              <p className="metric-change">{changeText(last - first, m.digits, m.unit, ind.direction === 'neutral' ? (m.key === 'attrition' ? 'down' : 'up') : ind.direction)}</p>
              <MiniBars
                data={s.labels.map((l, i) => ({ label: l, value: s.values[i], kind: i === 0 ? 'baseline' : 'main', highlight: i === s.values.length - 1 }))}
                max={max}
                digits={m.digits}
                title={`${m.label} over time`}
              />
            </div>
          );
        })
      )}
      {records && ind.id === '11' && <p className="note">JD updated: {records.jdUpdated[records.jdUpdated.length - 1] ? 'Yes' : 'Not yet'}</p>}
      <p className="note">Organisation-level data ({ind.howMeasured}); not split by user group or region.</p>
      {ind.note && <p className="note">{ind.note}</p>}
    </article>
  );
}

function DataRules() {
  return (
    <section aria-labelledby="rules-title" className="panel">
      <h2 id="rules-title">Data rules</h2>
      <ul>
        <li><strong>Anonymous:</strong> no name, email, employee ID, IP address, device fingerprint or time of answering. Work location is a broad region, not a project. Answers are kept only in the browser's localStorage; no cookies.</li>
        <li><strong>Minimum group size:</strong> no figure is shown for a filter combination with fewer than {MIN_REPORTING_SIZE} responses. A cell is also hidden if showing it would let someone work out a group of fewer than {MIN_REPORTING_SIZE} by subtraction.</li>
        <li><strong>Aggregates only:</strong> no page or export lists individual answers. The CSV contains only aggregated cells that pass the size rule.</li>
        <li><strong>No individual KPI:</strong> people, teams under {MIN_REPORTING_SIZE} people and sites are never ranked; there are no leaderboards.</li>
        <li><strong>Self-reported time:</strong> hours and % of time are self-reported, always labelled as such, and never used to evaluate individuals.</li>
        <li><strong>Scales:</strong> adapted from Bandura (2006), Porath et al. (2012) and a group-written questionnaire. They have not been tested for reliability or validity in this setting.</li>
      </ul>
    </section>
  );
}
