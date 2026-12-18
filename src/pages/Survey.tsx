import { useRef, useState, type FormEvent } from 'react';
import Logo from '../components/Logo';
import { EXERCISES, LIKERT_ITEMS, LIKERT_LABELS } from '../data/survey';
import { SURVEY_TASKS } from '../data/tasks';
import { LOCATIONS, ROUNDS, USER_GROUPS, type Location, type Round, type UserGroup } from '../data/types';
import { saveResponse } from '../lib/store';

type Step = 'start' | 'se' | 'ex' | 'likert' | 'hours' | 'thanks';
const SECTIONS: Step[] = ['se', 'ex', 'likert', 'hours'];
const SECTION_NAMES: Record<string, string> = {
  se: 'AI self-efficacy',
  ex: 'Verifying AI output',
  likert: 'Thriving, role and fairness',
  hours: 'Time (self-reported)',
};
/** Start screen (3) + 2 per task + exercises + statements + time section (4). */
const QUESTION_COUNT = 3 + 2 * SURVEY_TASKS.length + EXERCISES.length + LIKERT_ITEMS.length + 4;
const SE_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const SE_ANCHORS: [string, string] = ['0 = Cannot do at all', '100 = Highly certain can do'];

export default function Survey() {
  const [step, setStep] = useState<Step>('start');
  const [group, setGroup] = useState<UserGroup | ''>('');
  const [location, setLocation] = useState<Location | ''>('');
  const [round, setRound] = useState<Round | ''>('');
  const [seUse, setSeUse] = useState<Record<string, number>>({});
  const [seVerify, setSeVerify] = useState<Record<string, number>>({});
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [exSubmitted, setExSubmitted] = useState(false);
  const [likert, setLikert] = useState<Record<string, number>>({});
  const [hoursSaved, setHoursSaved] = useState('');
  const [hoursVerifying, setHoursVerifying] = useState('');
  const [timeShift, setTimeShift] = useState('');
  const [peer, setPeer] = useState<'' | 'colleague' | 'trainer'>('');
  const [error, setError] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  const go = (s: Step) => {
    setError('');
    setStep(s);
    window.scrollTo(0, 0);
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const sectionIndex = SECTIONS.indexOf(step);

  const submitStart = (e: FormEvent) => {
    e.preventDefault();
    if (!group || !location || round === '') return setError('Please choose a user group, a region and a measurement round.');
    go('se');
  };

  const submitSe = (e: FormEvent) => {
    e.preventDefault();
    const missing = SURVEY_TASKS.filter((t) => seUse[t.id] === undefined || seVerify[t.id] === undefined).length;
    if (missing) return setError(`${missing} task(s) still need both answers.`);
    go('ex');
  };

  const submitEx = (e: FormEvent) => {
    e.preventDefault();
    if (!exSubmitted) {
      const missing = EXERCISES.filter((x) => choices[x.id] === undefined).length;
      if (missing) return setError(`${missing} exercise(s) still need an answer.`);
      setError('');
      setExSubmitted(true);
      return;
    }
    go('likert');
  };

  const submitLikert = (e: FormEvent) => {
    e.preventDefault();
    const missing = LIKERT_ITEMS.filter((i) => likert[i.id] === undefined).length;
    if (missing) return setError(`${missing} statement(s) still need an answer.`);
    go('hours');
  };

  const submitHours = (e: FormEvent) => {
    e.preventDefault();
    const hs = Number(hoursSaved);
    const hv = Number(hoursVerifying);
    const ts = Number(timeShift);
    if (hoursSaved === '' || hoursVerifying === '' || timeShift === '' || !peer)
      return setError('Please answer all 4 questions.');
    if ([hs, hv].some((v) => Number.isNaN(v) || v < 0 || v > 60)) return setError('Hours must be between 0 and 60.');
    if (Number.isNaN(ts) || ts < 0 || ts > 100) return setError('The share of time must be between 0 and 100.');
    saveResponse({
      group: group as UserGroup,
      location: location as Location,
      round: round as Round,
      seUse,
      seVerify,
      exercises: Object.fromEntries(EXERCISES.map((x) => [x.id, choices[x.id] === x.answer])),
      likert,
      hoursSaved: hs,
      hoursVerifying: hv,
      timeShiftPct: ts,
      learnedFrom: peer as 'colleague' | 'trainer',
    });
    go('thanks');
  };

  const errorBox = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  );

  const progress = sectionIndex >= 0 && (
    <div className="progress">
      <p className="progress-label">
        Section {sectionIndex + 1} of {SECTIONS.length}: {SECTION_NAMES[step]}
      </p>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Survey progress"
        aria-valuemin={0}
        aria-valuemax={SECTIONS.length}
        aria-valuenow={sectionIndex + 1}
      >
        <div className="progress-fill" style={{ width: `${((sectionIndex + 1) / SECTIONS.length) * 100}%` }} />
      </div>
    </div>
  );

  if (step === 'start') {
    return (
      <div className="page narrow">
        <div className="logo-stage">
          <Logo className="stage-logo" />
        </div>
        <h1 ref={headingRef} tabIndex={-1}>
          Anonymous survey
        </h1>
        <p>
          {QUESTION_COUNT} questions in 4 short sections. We do not ask for your name, email or employee ID. You will not
          see a personal score, and results are only shown for groups of 5 or more people.
        </p>
        <form onSubmit={submitStart} noValidate>
          <ChoiceGroup legend="Which user group are you in?" name="group" value={group} onChange={(v) => setGroup(v as UserGroup)}
            options={USER_GROUPS.map((g) => ({ value: g.id, label: g.label }))} />
          <div className="field">
            <label htmlFor="location">Region you work in</label>
            <select id="location" value={location} onChange={(e) => setLocation(e.target.value as Location)}>
              <option value="">Choose a region</option>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </div>
          <ChoiceGroup legend="Measurement round" name="round" value={round === '' ? '' : String(round)} onChange={(v) => setRound(Number(v) as Round)}
            options={ROUNDS.map((r) => ({ value: String(r.id), label: r.label }))} />
          {errorBox}
          <button type="submit" className="btn btn-primary">Start</button>
        </form>
      </div>
    );
  }

  if (step === 'se') {
    return (
      <div className="page narrow">
        {progress}
        <h1 ref={headingRef} tabIndex={-1}>AI self-efficacy</h1>
        <p>
          For each task below: <strong>How confident are you that you can do this?</strong> Rate how well you{' '}
          <em>can do</em> it as of now, from 0 (cannot do at all) to 100 (highly certain can do). 50 means moderately
          certain can do.
        </p>
        <form onSubmit={submitSe} noValidate>
          {SURVEY_TASKS.map((t) => (
            <div className="task-block" key={t.id}>
              <h2 className="task-title">
                {t.task} <span className="tag">Category {t.category}</span>
              </h2>
              <ScaleGroup legend="I can use AI to do this task" name={`use-${t.id}`} levels={SE_LEVELS} anchors={SE_ANCHORS}
                value={seUse[t.id]} onChange={(v) => setSeUse({ ...seUse, [t.id]: v })} />
              <ScaleGroup legend="I can check AI output for this task and find its errors" name={`ver-${t.id}`} levels={SE_LEVELS} anchors={SE_ANCHORS}
                value={seVerify[t.id]} onChange={(v) => setSeVerify({ ...seVerify, [t.id]: v })} />
            </div>
          ))}
          {errorBox}
          <NavButtons onBack={() => go('start')} />
        </form>
      </div>
    );
  }

  if (step === 'ex') {
    return (
      <div className="page narrow">
        {progress}
        <h1 ref={headingRef} tabIndex={-1}>Verifying AI output</h1>
        <p>Each exercise shows the <strong>original data</strong> (measurements, test results) and an <strong>AI draft</strong> written from it. The AI draft has exactly one line that does not match the original data. Compare them and pick that line. The answers appear after you submit. All figures are illustrative.</p>
        <form onSubmit={submitEx} noValidate>
          {EXERCISES.map((x) => (
            <fieldset className="exercise" key={x.id} disabled={exSubmitted}>
              <legend>{x.title}</legend>
              <div className="source-doc">
                <p className="doc-label">Original data: {x.source.title}</p>
                <table className="source-table">
                  <caption className="sr-only">{x.source.title}</caption>
                  <thead>
                    <tr>
                      {x.source.columns.map((c) => (
                        <th key={c} scope="col">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {x.source.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cellText, ci) => (ci === 0 ? <th key={ci} scope="row">{cellText}</th> : <td key={ci}>{cellText}</td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {x.source.note && <p className="doc-note">{x.source.note}</p>}
              </div>
              <p className="doc-label">AI draft. {x.intro}</p>
              <div className="doc-snippet">
                {x.lines.map((line, i) => {
                  const isAnswer = exSubmitted && i === x.answer;
                  const isWrongPick = exSubmitted && choices[x.id] === i && i !== x.answer;
                  return (
                    <label key={i} className={`snippet-line${choices[x.id] === i ? ' selected' : ''}${isAnswer ? ' correct' : ''}${isWrongPick ? ' wrong' : ''}`}>
                      <input type="radio" name={x.id} checked={choices[x.id] === i} onChange={() => setChoices({ ...choices, [x.id]: i })} />
                      <span className="line-no">({i + 1})</span> {line}
                      {isAnswer && <span className="mark"> ✓ This line has the error</span>}
                      {isWrongPick && <span className="mark"> Your choice</span>}
                    </label>
                  );
                })}
              </div>
              {exSubmitted && <p className="explanation"><strong>Explanation:</strong> {x.explanation}</p>}
            </fieldset>
          ))}
          {errorBox}
          <NavButtons onBack={exSubmitted ? undefined : () => go('se')} nextLabel={exSubmitted ? 'Continue' : 'Submit answers'} />
        </form>
      </div>
    );
  }

  if (step === 'likert') {
    return (
      <div className="page narrow">
        {progress}
        <h1 ref={headingRef} tabIndex={-1}>Thriving, future role and fairness</h1>
        <p>How much do you agree with each statement? (1 = strongly disagree, 5 = strongly agree)</p>
        <form onSubmit={submitLikert} noValidate>
          {LIKERT_ITEMS.map((item) => (
            <ScaleGroup key={item.id} legend={item.text} name={item.id} levels={[1, 2, 3, 4, 5]}
              labels={LIKERT_LABELS} value={likert[item.id]} onChange={(v) => setLikert({ ...likert, [item.id]: v })} />
          ))}
          {errorBox}
          <NavButtons onBack={() => go('ex')} />
        </form>
      </div>
    );
  }

  if (step === 'hours') {
    return (
      <div className="page narrow">
        {progress}
        <h1 ref={headingRef} tabIndex={-1}>Working time (self-reported)</h1>
        <p className="muted">
          These are your own estimates. They are only shown in aggregate and are never used to evaluate individuals.
        </p>
        <form onSubmit={submitHours} noValidate>
          <div className="field">
            <label htmlFor="hs">On average, how many hours per week does AI save you? (Time Dividend, self-reported)</label>
            <input id="hs" type="number" inputMode="decimal" min={0} max={60} step={0.5} value={hoursSaved} onChange={(e) => setHoursSaved(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="hv">How many hours per week do you spend checking AI output? (self-reported)</label>
            <input id="hv" type="number" inputMode="decimal" min={0} max={60} step={0.5} value={hoursVerifying} onChange={(e) => setHoursVerifying(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ts">
              Compared with before the programme, roughly what % of your working time has moved from Category A work
              (paperwork, compiling) to Category C work (on site, coordination, accountability)? (0–100, self-reported)
            </label>
            <input id="ts" type="number" inputMode="numeric" min={0} max={100} step={1} value={timeShift} onChange={(e) => setTimeShift(e.target.value)} />
          </div>
          <ChoiceGroup legend="Did you learn to use AI mainly from a colleague or from a trainer?" name="peer" value={peer}
            onChange={(v) => setPeer(v as 'colleague' | 'trainer')}
            options={[{ value: 'colleague', label: 'Colleague' }, { value: 'trainer', label: 'Trainer' }]} />
          {errorBox}
          <NavButtons onBack={() => go('likert')} nextLabel="Submit survey" />
        </form>
      </div>
    );
  }

  return (
    <div className="page narrow center">
      <div className="logo-stage">
        <Logo className="stage-logo" />
      </div>
      <h1 ref={headingRef} tabIndex={-1}>Thank you for taking part</h1>
      <p>
        Your answers were saved anonymously in this browser. Results are only shown for groups of 5 or more responses and
        are never used to evaluate individuals.
      </p>
      <a className="btn btn-secondary" href="#/">Back to home</a>
    </div>
  );
}

function ChoiceGroup(props: {
  legend: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="choice-group">
      <legend>{props.legend}</legend>
      {props.options.map((o) => (
        <label key={o.value} className={`choice${props.value === o.value ? ' selected' : ''}`}>
          <input type="radio" name={props.name} value={o.value} checked={props.value === o.value} onChange={() => props.onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

function ScaleGroup(props: {
  legend: string;
  name: string;
  levels: number[];
  labels?: string[];
  anchors?: [string, string];
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  return (
    <fieldset className="scale-group">
      <legend>{props.legend}</legend>
      <div className="scale-options">
        {props.levels.map((lv, i) => (
          <label key={lv} className={`scale-option${props.value === lv ? ' selected' : ''}`}>
            <input type="radio" name={props.name} value={lv} checked={props.value === lv} onChange={() => props.onChange(lv)}
              aria-label={props.labels ? `${lv}: ${props.labels[i]}` : String(lv)} />
            <span aria-hidden="true">{lv}</span>
          </label>
        ))}
      </div>
      {(props.anchors || props.labels) && (
        <div className="scale-anchors" aria-hidden="true">
          <span>{props.anchors?.[0] ?? props.labels?.[0]}</span>
          <span>{props.anchors?.[1] ?? props.labels?.[props.labels.length - 1]}</span>
        </div>
      )}
    </fieldset>
  );
}

function NavButtons({ onBack, nextLabel = 'Continue' }: { onBack?: () => void; nextLabel?: string }) {
  return (
    <div className="button-row">
      {onBack && (
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
      )}
      <button type="submit" className="btn btn-primary">
        {nextLabel}
      </button>
    </div>
  );
}
