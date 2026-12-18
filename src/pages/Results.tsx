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
import { clearLocalResponses, DEMO, loadLocalResponses, loadSourceMode, saveSourceMode, type DataSourceMode } from '../lib/store';

const ROUND_SHORT: Record<Round, string> = { 0: 'Baseline', 6: 'Tháng 6', 12: 'Tháng 12' };
/** Overconfidence flag on the gap view: self-efficacy minus pass rate, in points. ASSUMPTION. */
const GAP_ATTENTION = 20;

const hiddenLabel = (reason?: string) => (reason === 'subtraction' ? 'Ẩn để tránh suy ra nhóm dưới 5' : HIDDEN_TEXT);

export default function Results() {
  const [mode, setMode] = useState<DataSourceMode>(loadSourceMode());
  const [localVersion, setLocalVersion] = useState(0);
  const [filter, setFilter] = useState<Filter>({ round: 12, group: 'all', location: 'all' });

  const responses: SurveyResponse[] = useMemo(() => (mode === 'demo' ? DEMO.responses : loadLocalResponses()), [mode, localVersion]);
  const records: OrgRecords | null = mode === 'demo' ? DEMO.records : null;

  const switchMode = (m: DataSourceMode) => {
    setMode(m);
    saveSourceMode(m);
  };

  const round = filter.round === 'all' ? 12 : filter.round;
  const cell: Filter = { ...filter, round };
  const diagnostics = evaluateRules(responses, cell);
  const groupScan = USER_GROUPS.map((g) => ({ group: g, results: evaluateRules(responses, { ...cell, group: g.id }) }));

  return (
    <div className="page">
      {mode === 'demo' && (
        <div className="demo-banner" role="status">
          <strong>Dữ liệu minh họa, không phải dữ liệu của Deo Ca</strong>
          <span> · {DEMO.responses.length} phản hồi giả lập để thử dashboard.</span>
        </div>
      )}
      <div className="results-head">
        <h1>Kết quả tổng hợp</h1>
        <div className="source-toggle" role="group" aria-label="Nguồn dữ liệu">
          <button type="button" className={`btn ${mode === 'demo' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={mode === 'demo'} onClick={() => switchMode('demo')}>
            Dữ liệu minh họa
          </button>
          <button type="button" className={`btn ${mode === 'local' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={mode === 'local'} onClick={() => switchMode('local')}>
            Dữ liệu thu trên máy này
          </button>
        </div>
      </div>

      <p className="muted">
        Đang dùng {responses.length} phản hồi. Mọi số liệu dưới {MIN_REPORTING_SIZE} phản hồi đều bị ẩn. Thay đổi so với
        baseline được tính trên cùng nhóm và dự án.
      </p>

      <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Bộ lọc">
        <div className="field">
          <label htmlFor="f-round">Đợt đo</label>
          <select id="f-round" value={String(filter.round)} onChange={(e) => setFilter({ ...filter, round: Number(e.target.value) as Round })}>
            {ROUNDS.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-group">Nhóm người dùng</label>
          <select id="f-group" value={filter.group} onChange={(e) => setFilter({ ...filter, group: e.target.value as Filter['group'] })}>
            <option value="all">Tất cả nhóm</option>
            {USER_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-loc">Dự án</label>
          <select id="f-loc" value={filter.location} onChange={(e) => setFilter({ ...filter, location: e.target.value as Filter['location'] })}>
            <option value="all">Tất cả dự án</option>
            {LOCATIONS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>
        <div className="field export">
          <button type="button" className="btn btn-secondary" onClick={() => downloadAggregatedCsv(responses, `ket-qua-tong-hop-${mode}.csv`)}>
            Tải CSV tổng hợp
          </button>
        </div>
      </form>

      <section aria-labelledby="diag-title" className="panel">
        <h2 id="diag-title">Diagnostic rules</h2>
        <p className="muted">
          Đọc kết quả của bộ lọc hiện tại ({ROUND_SHORT[round]} so với baseline) và gợi ý hành động. Ngưỡng là giả định của
          bản mẫu: self-efficacy tăng từ {THRESHOLDS.seRisePoints} điểm, hành vi đổi từ {THRESHOLDS.behaviourChangePct} điểm
          %, thriving giảm từ {Math.abs(THRESHOLDS.thrivingFall)} điểm.
        </p>
        <RuleList results={diagnostics} />
        <details className="group-scan">
          <summary>Xem quy tắc 1 và 2 theo từng nhóm người dùng</summary>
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
          Mức tự tin kiểm tra kết quả AI (0–100) đặt cạnh tỷ lệ làm đúng bài kiểm tra (%), {ROUND_SHORT[round]}, dự án:{' '}
          {filter.location === 'all' ? 'tất cả' : LOCATIONS.find((l) => l.id === filter.location)?.label}. Chênh lệch từ{' '}
          {GAP_ATTENTION} điểm được đánh dấu là rủi ro tự tin quá mức (ngưỡng giả định).
        </p>
        <PairedBars
          rows={[{ id: 'all' as const, label: 'Tất cả nhóm' }, ...USER_GROUPS.map((g) => ({ id: g.id, label: g.label }))].map((g) => {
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
        <h2 id="part-title">Tỷ lệ tham gia theo dự án, {ROUND_SHORT[round]}</h2>
        <p className="muted">Số phản hồi chia cho số kỹ sư thuộc diện khảo sát của từng dự án. Thứ tự cố định, không xếp hạng.</p>
        <Participation responses={responses} round={round} />
      </section>

      <h2 className="section-title">Chỉ số</h2>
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
              if (window.confirm('Xóa toàn bộ phản hồi đã lưu trên trình duyệt này?')) {
                clearLocalResponses();
                setLocalVersion((v) => v + 1);
              }
            }}
          >
            Xóa dữ liệu thu trên máy này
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
              {r.state === 'triggered' ? '⚠ Cần hành động' : r.state === 'not_triggered' ? '✓ Chưa khớp' : '… Chưa đủ dữ liệu'}
            </span>
            <strong>
              Quy tắc {r.rule.id.slice(1)}: Nếu {r.rule.condition.toLowerCase()}
            </strong>
            {r.rule.status === 'draft' && <span className="tag">Draft, chưa có trong Week 8</span>}
          </div>
          <p className="rule-evidence">{r.evidence}</p>
          {r.state === 'triggered' && (
            <p className="rule-action">
              {!compact && <>{r.rule.meaning} </>}
              <strong>Hành động: {r.rule.action}</strong>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function Participation({ responses, round }: { responses: SurveyResponse[]; round: Round }) {
  const rows = participationByLocation(responses, round, LOCATIONS.map((l) => l.id));
  const groupRate = (remote: boolean) => {
    const locs = LOCATIONS.filter((l) => l.remote === remote).map((l) => l.id);
    const sel = rows.filter((r) => locs.includes(r.location));
    const n = sel.reduce((a, r) => a + r.n, 0);
    const hc = sel.reduce((a, r) => a + r.headcount, 0);
    return n >= MIN_REPORTING_SIZE ? (100 * n) / hc : null;
  };
  const othersRate = groupRate(false);
  const farRate = groupRate(true);
  const rateCell = (rate: number | null, low: boolean) =>
    rate === null ? (
      <span className="muted">{HIDDEN_TEXT}</span>
    ) : (
      <span className="bar-cell">
        <span className={`hbar ${low ? 'red' : 'navy'}`} style={{ width: `${Math.min(100, rate) * 2}px` }} />
        <span>{formatValue(rate, 0, '%')}</span>
      </span>
    );
  const farLow = othersRate !== null && (farRate === null || farRate < othersRate);
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Dự án</th>
            <th scope="col">Tỷ lệ tham gia</th>
            <th scope="col">Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const loc = LOCATIONS.find((l) => l.id === r.location)!;
            return (
              <tr key={r.location}>
                <th scope="row">{loc.label}</th>
                <td>{rateCell(r.rate, false)}</td>
                <td>{loc.remote ? 'Vùng xa' : ''}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Nhóm dự án vùng xa (gộp)</th>
            <td>{rateCell(farRate, farLow)}</td>
            <td>{farLow ? <span className="attention-text">⚠ Thấp hơn các dự án còn lại (xem quy tắc 3)</span> : ''}</td>
          </tr>
          <tr>
            <th scope="row">Các dự án còn lại (gộp)</th>
            <td>{rateCell(othersRate, false)}</td>
            <td />
          </tr>
        </tfoot>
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
    direction === 'neutral' || delta === 0 ? '' : (delta > 0) === (direction === 'up') ? ' (theo hướng tốt)' : ' (ngược hướng mong muốn)';
  return `${sign}${formatValue(delta, digits, unit === '%' ? ' điểm %' : unit === '/100' ? ' điểm' : unit === '/5' ? '' : unit)} so với baseline${word}`;
}

function CardHead({ ind }: { ind: Indicator }) {
  return (
    <header className="card-head">
      <p className="card-kicker">
        {ind.supplementary ? 'Bổ sung' : `Chỉ số ${ind.id}`} · {ind.construct}
      </p>
      <h3>{ind.nameVi}</h3>
      <p className="tags">
        {ind.pillars.map((p) => (
          <span key={p} className="tag" title={PILLARS[p]}>{p}</span>
        ))}
        <span className="tag">AMO: {ind.amo}</span>
        <span className="tag">Đo: {ind.whenMeasured}</span>
      </p>
    </header>
  );
}

function SurveyCard({ ind, responses, filter }: { ind: Indicator; responses: SurveyResponse[]; filter: Filter }) {
  const round = filter.round as Round;
  const offSchedule = ind.scheduledRounds && !ind.scheduledRounds.includes(round);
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
                    ? 'Đây là đợt baseline'
                    : base.visible && now.value !== null && base.value !== null
                      ? changeText(now.value - base.value, m.digits, m.unit, ind.direction)
                      : `Baseline: ${hiddenLabel(base.reason)}`}
                </p>
              </>
            ) : (
              <p className="metric-hidden">{hiddenLabel(now.reason)}</p>
            )}
            <MiniBars data={series} max={max} digits={m.digits} title={`${m.label} qua các đợt đo`} />
          </div>
        );
      })}
      {offSchedule && <p className="note">Theo kế hoạch, chỉ số này đo vào: {ind.whenMeasured}. Bản mẫu hỏi ở mọi đợt.</p>}
      {ind.id === '10' || ind.id === 'S2' ? <p className="note">Số tự báo cáo, không dùng để đánh giá cá nhân.</p> : null}
      {ind.prototypeNote && <p className="note">{ind.prototypeNote}</p>}
    </article>
  );
}

function RecordCard({ ind, records }: { ind: Indicator; records: OrgRecords | null }) {
  return (
    <article className="card">
      <CardHead ind={ind} />
      {!records ? (
        <p className="metric-hidden">Chưa có dữ liệu hồ sơ. Chỉ số này lấy từ {ind.howMeasured}, chỉ có trong dữ liệu minh họa.</p>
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
                title={`${m.label} theo thời gian`}
              />
            </div>
          );
        })
      )}
      {records && ind.id === '11' && <p className="note">JD đã cập nhật: {records.jdUpdated[records.jdUpdated.length - 1] ? 'Có' : 'Chưa'}</p>}
      <p className="note">Dữ liệu cấp tổ chức ({ind.howMeasured}), không chia theo bộ lọc nhóm hay nơi làm việc.</p>
      {ind.prototypeNote && <p className="note">{ind.prototypeNote}</p>}
    </article>
  );
}

function DataRules() {
  return (
    <section aria-labelledby="rules-title" className="panel">
      <h2 id="rules-title">Quy tắc dữ liệu</h2>
      <ul>
        <li><strong>Ẩn danh:</strong> không thu tên, email, mã nhân viên, IP, dấu vết thiết bị hay thời điểm trả lời. Chỉ dùng localStorage để lưu câu trả lời trên máy, không dùng cookie.</li>
        <li><strong>Cỡ nhóm tối thiểu:</strong> không hiển thị số liệu nào cho tổ hợp bộ lọc dưới {MIN_REPORTING_SIZE} phản hồi. Một ô cũng bị ẩn nếu hiển thị nó sẽ cho phép trừ ra một nhóm dưới {MIN_REPORTING_SIZE} người.</li>
        <li><strong>Chỉ số liệu tổng hợp:</strong> không có trang hay file xuất nào liệt kê từng câu trả lời. File CSV chỉ gồm các ô tổng hợp đã qua quy tắc cỡ nhóm.</li>
        <li><strong>Không dùng làm KPI cá nhân:</strong> không xếp hạng người, đội dưới {MIN_REPORTING_SIZE} người hay công trường; không có bảng xếp hạng.</li>
        <li><strong>Thời gian tự báo cáo:</strong> số giờ và % thời gian là số tự báo cáo, luôn được ghi rõ và không bao giờ dùng để đánh giá cá nhân.</li>
        <li><strong>Thang đo:</strong> adapted from Bandura (2006), Porath et al. (2012) và bảng hỏi do nhóm tự viết. Các thang đo chưa được kiểm định cho bối cảnh này.</li>
      </ul>
    </section>
  );
}
