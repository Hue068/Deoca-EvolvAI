import { INDICATORS, PILLARS } from '../data/indicators';
import { RULES } from '../data/rules';
import { CATEGORY_LABELS, SURVEY_TASKS, TASK_AREAS, type Category } from '../data/tasks';
import { LOCATIONS } from '../data/types';

const DIRECTION = { up: 'Higher is better', down: 'Lower is better', neutral: 'Read in context' } as const;

export default function About() {
  const counts = TASK_AREAS.flatMap((a) => a.tasks).reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  }, {});
  return (
    <div className="page">
      <h1>How we measure</h1>
      <p className="lead">
        Each indicator below is measured as described. The scales are <em>adapted from</em> Bandura (2006), Porath et al.
        (2012) and a group-written questionnaire. This is a prototype: it uses illustrative data and no internal Deo Ca
        data.
      </p>

      <table className="data-table about-table">
        <caption className="sr-only">Indicators, how and when they are measured, and the source of each scale</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Indicator</th>
            <th scope="col">Pillar / AMO</th>
            <th scope="col">How and when</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {INDICATORS.map((i) => (
            <tr key={i.id}>
              <th scope="row" data-label="#">{i.id}</th>
              <td data-label="Indicator">
                <strong>{i.construct}</strong>
                <br />
                {i.nameEn}
                <br />
                <span className="muted small">
                  {i.unit} · {DIRECTION[i.direction]}
                </span>
              </td>
              <td data-label="Pillar / AMO">
                {i.pillars.join(', ')}
                <br />
                <span className="muted small">{i.amo}</span>
              </td>
              <td data-label="How and when">
                {i.howMeasured}
                <br />
                <span className="muted small">{i.whenMeasured}</span>
              </td>
              <td data-label="Source" className="small">{i.adaptedFrom}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        S1 and S2 are supplementary dashboard views built from the survey. Pillars:{' '}
        {Object.values(PILLARS).join('; ')}.
      </p>

      <h2>Diagnostic rules</h2>
      <ol>
        {RULES.map((r) => (
          <li key={r.id}>
            If {r.condition}: {r.meaning} <strong>Action: {r.action}</strong>
          </li>
        ))}
      </ol>

      <h2>Work regions</h2>
      <p>
        To protect anonymity, the survey asks for a broad region rather than a project:{' '}
        {LOCATIONS.map((l) => l.label).join('; ')}. The grouping is illustrative.
      </p>

      <h2>Task classification</h2>
      <ul>
        {(['A', 'B', 'C', 'A+C', 'B+C'] as Category[]).map((c) => (
          <li key={c}>
            {CATEGORY_LABELS[c]}: {counts[c] ?? 0} tasks
          </li>
        ))}
      </ul>
      <p>
        The self-efficacy section asks about {SURVEY_TASKS.length} representative Category A and B tasks, with two
        questions each: confidence in using AI and confidence in checking AI output. Category C tasks are not included
        because AI cannot do them.
      </p>
      <details>
        <summary>Show all 61 tasks</summary>
        {TASK_AREAS.map((a) => (
          <div key={a.id}>
            <h3>
              {a.id}. {a.name}
            </h3>
            <ul>
              {a.tasks.map((t) => (
                <li key={t.id}>
                  {t.id} {t.task}{' '}
                  <span className="tag">{t.category === 'A+C' || t.category === 'B+C' ? `Mixed (${t.category.replace('+', ' + ')})` : t.category}</span>
                  {t.whyHuman.length > 0 && <span className="muted"> · Human needed for: {t.whyHuman.join(', ')}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>

      <h2>References</h2>
      <ul className="refs">
        <li>
          Bandura, A 2006, &lsquo;Guide for constructing self-efficacy scales&rsquo;, in F Pajares &amp; T Urdan (eds),{' '}
          <em>Self-efficacy beliefs of adolescents</em>, Information Age Publishing, Greenwich, CT, pp. 307–337.
        </li>
        <li>
          Porath, C, Spreitzer, G, Gibson, C &amp; Garnett, FG 2012, &lsquo;Thriving at work: toward its measurement,
          construct validation, and theoretical refinement&rsquo;, <em>Journal of Organizational Behavior</em>, vol. 33,
          no. 2, pp. 250–275.
        </li>
      </ul>
    </div>
  );
}
