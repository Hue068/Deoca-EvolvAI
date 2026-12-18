import { useId } from 'react';

// Small SVG charts. Navy = main series, 40% navy tint = baseline/comparison,
// red only for an item that needs attention. Every bar carries a text label.

export interface BarDatum {
  label: string;
  value: number | null;
  /** Shown instead of the value when the bar is hidden by the size rule. */
  hiddenText?: string;
  kind?: 'main' | 'baseline' | 'attention';
  highlight?: boolean;
}

export function MiniBars({
  data,
  max,
  digits = 0,
  title,
}: {
  data: BarDatum[];
  max: number;
  digits?: number;
  title: string;
}) {
  const patternId = `hatch${useId().replace(/:/g, '')}`;
  const w = 240;
  const h = 110;
  const top = 18;
  const bottom = 22;
  const plotH = h - top - bottom;
  const slot = w / data.length;
  const barW = Math.min(44, slot * 0.6);
  const desc = data
    .map((d) => `${d.label}: ${d.value === null ? d.hiddenText ?? 'none' : d.value.toFixed(digits)}`)
    .join('; ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mini-chart" role="img" aria-label={`${title}. ${desc}`}>
      <defs>
        <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--navy-40)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--white)" strokeWidth="2" />
        </pattern>
      </defs>
      <line x1={0} x2={w} y1={top + plotH} y2={top + plotH} stroke="var(--border)" />
      {data.map((d, i) => {
        const x = i * slot + (slot - barW) / 2;
        const cx = i * slot + slot / 2;
        if (d.value === null) {
          return (
            <g key={d.label}>
              <rect x={x} y={top + plotH - 20} width={barW} height={20} fill="none" stroke="var(--border)" strokeDasharray="3 3" />
              <text x={cx} y={top + plotH - 25} textAnchor="middle" className="chart-val muted-text">
                {d.hiddenText ?? '–'}
              </text>
              <text x={cx} y={h - 6} textAnchor="middle" className="chart-lbl">{d.label}</text>
            </g>
          );
        }
        const bh = Math.max(2, (Math.max(0, d.value) / max) * plotH);
        const fill = d.kind === 'baseline' ? `url(#${patternId})` : d.kind === 'attention' ? 'var(--red)' : 'var(--navy)';
        return (
          <g key={d.label}>
            <rect x={x} y={top + plotH - bh} width={barW} height={bh} fill={fill} stroke={d.highlight ? 'var(--ink)' : 'none'} strokeWidth={d.highlight ? 2 : 0} />
            <text x={cx} y={top + plotH - bh - 5} textAnchor="middle" className={`chart-val${d.highlight ? ' strong' : ''}`}>
              {d.value.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })}
            </text>
            <text x={cx} y={h - 6} textAnchor="middle" className={`chart-lbl${d.highlight ? ' strong' : ''}`}>{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Two horizontal bars per row: self-efficacy (navy) next to pass rate (hatched tint). */
export function PairedBars({
  rows,
}: {
  rows: { label: string; a: number | null; b: number | null; attention?: boolean; hiddenText?: string }[];
}) {
  return (
    <div className="paired">
      <div className="legend" aria-hidden="true">
        <span><i className="swatch navy" /> Self-efficacy in verifying AI (0–100)</span>
        <span><i className="swatch hatch" /> Verification exercises passed (%)</span>
      </div>
      <table className="paired-table">
        <caption className="sr-only">Confidence in verifying AI compared with the verification pass rate</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Group</th>
            <th scope="col">Self-efficacy and pass rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>
                {r.a === null || r.b === null ? (
                  <span className="muted">{r.hiddenText}</span>
                ) : (
                  <div className="pair">
                    <div className="hbar-row">
                      <div className="hbar navy" style={{ width: `${r.a}%` }} />
                      <span className="hbar-val">Confidence {Math.round(r.a)}</span>
                    </div>
                    <div className="hbar-row">
                      <div className="hbar hatch" style={{ width: `${r.b}%` }} />
                      <span className="hbar-val">Passed {Math.round(r.b)}%</span>
                    </div>
                    <p className={`gap-text${r.attention ? ' attention' : ''}`}>
                      Gap {r.a - r.b >= 0 ? '+' : ''}
                      {Math.round(r.a - r.b)} pts{r.attention ? ' ⚠ Overconfidence risk' : ''}
                    </p>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
