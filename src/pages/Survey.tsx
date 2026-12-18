import { useRef, useState, type FormEvent } from 'react';
import Logo from '../components/Logo';
import { EXERCISES, LIKERT_ITEMS, LIKERT_LABELS } from '../data/survey';
import { SURVEY_TASKS, TASK_LABELS_VI } from '../data/tasks';
import { LOCATIONS, ROUNDS, USER_GROUPS, type Location, type Round, type UserGroup } from '../data/types';
import { saveResponse } from '../lib/store';

type Step = 'start' | 'se' | 'ex' | 'likert' | 'hours' | 'thanks';
const SECTIONS: Step[] = ['se', 'ex', 'likert', 'hours'];
const SECTION_NAMES: Record<string, string> = {
  se: 'AI self-efficacy',
  ex: 'Bài kiểm tra kết quả AI',
  likert: 'Thriving, vai trò và công bằng',
  hours: 'Thời gian (tự báo cáo)',
};
const SE_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const SE_ANCHORS: [string, string] = ['0 = Hoàn toàn không thể làm', '100 = Chắc chắn có thể làm'];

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
    if (!group || !location || round === '') return setError('Vui lòng chọn đủ nhóm người dùng, dự án và đợt đo.');
    go('se');
  };

  const submitSe = (e: FormEvent) => {
    e.preventDefault();
    const missing = SURVEY_TASKS.filter((t) => seUse[t.id] === undefined || seVerify[t.id] === undefined).length;
    if (missing) return setError(`Còn ${missing} việc chưa trả lời đủ hai câu.`);
    go('ex');
  };

  const submitEx = (e: FormEvent) => {
    e.preventDefault();
    if (!exSubmitted) {
      const missing = EXERCISES.filter((x) => choices[x.id] === undefined).length;
      if (missing) return setError(`Còn ${missing} bài chưa chọn đáp án.`);
      setError('');
      setExSubmitted(true);
      return;
    }
    go('likert');
  };

  const submitLikert = (e: FormEvent) => {
    e.preventDefault();
    const missing = LIKERT_ITEMS.filter((i) => likert[i.id] === undefined).length;
    if (missing) return setError(`Còn ${missing} câu chưa trả lời.`);
    go('hours');
  };

  const submitHours = (e: FormEvent) => {
    e.preventDefault();
    const hs = Number(hoursSaved);
    const hv = Number(hoursVerifying);
    const ts = Number(timeShift);
    if (hoursSaved === '' || hoursVerifying === '' || timeShift === '' || !peer)
      return setError('Vui lòng trả lời đủ 4 câu.');
    if ([hs, hv].some((v) => Number.isNaN(v) || v < 0 || v > 60)) return setError('Số giờ phải từ 0 đến 60.');
    if (Number.isNaN(ts) || ts < 0 || ts > 100) return setError('Tỷ lệ thời gian phải từ 0 đến 100.');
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
        Phần {sectionIndex + 1}/{SECTIONS.length}: {SECTION_NAMES[step]}
      </p>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Tiến độ khảo sát"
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
          Khảo sát ẩn danh
        </h1>
        <p>
          Khoảng 10 phút. Không hỏi tên, email hay mã nhân viên. Bạn sẽ không thấy điểm cá nhân và kết quả chỉ được xem
          theo nhóm từ 5 người trở lên.
        </p>
        <form onSubmit={submitStart} noValidate>
          <ChoiceGroup legend="Bạn thuộc nhóm người dùng AI nào?" name="group" value={group} onChange={(v) => setGroup(v as UserGroup)}
            options={USER_GROUPS.map((g) => ({ value: g.id, label: g.label }))} />
          <div className="field">
            <label htmlFor="location">Dự án bạn đang làm việc</label>
            <select id="location" value={location} onChange={(e) => setLocation(e.target.value as Location)}>
              <option value="">Chọn dự án</option>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
          </div>
          <ChoiceGroup legend="Đợt đo" name="round" value={round === '' ? '' : String(round)} onChange={(v) => setRound(Number(v) as Round)}
            options={ROUNDS.map((r) => ({ value: String(r.id), label: r.label }))} />
          {errorBox}
          <button type="submit" className="btn btn-primary">Bắt đầu</button>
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
          Với mỗi việc dưới đây: <strong>Bạn tự tin đến mức nào khi làm việc này?</strong> Hãy đánh giá mức bạn{' '}
          <em>có thể làm được</em> ở thời điểm hiện tại, từ 0 (hoàn toàn không thể làm) đến 100 (chắc chắn có thể làm).
          50 nghĩa là khá chắc có thể làm.
        </p>
        <form onSubmit={submitSe} noValidate>
          {SURVEY_TASKS.map((t) => (
            <div className="task-block" key={t.id}>
              <h2 className="task-title">
                {TASK_LABELS_VI[t.id] ?? t.task} <span className="tag">Category {t.category}</span>
              </h2>
              <ScaleGroup legend="Tôi có thể dùng AI để làm việc này" name={`use-${t.id}`} levels={SE_LEVELS} anchors={SE_ANCHORS}
                value={seUse[t.id]} onChange={(v) => setSeUse({ ...seUse, [t.id]: v })} />
              <ScaleGroup legend="Tôi có thể kiểm tra và phát hiện lỗi trong kết quả AI cho việc này" name={`ver-${t.id}`} levels={SE_LEVELS} anchors={SE_ANCHORS}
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
        <h1 ref={headingRef} tabIndex={-1}>Bài kiểm tra kết quả AI</h1>
        <p>Mỗi bài có <strong>dữ liệu gốc</strong> (số đo, kết quả thí nghiệm) và <strong>bản AI soạn</strong> từ dữ liệu đó. Bản AI soạn có đúng một dòng sai so với dữ liệu gốc. Hãy đối chiếu và chọn dòng sai. Đáp án hiện ra sau khi bạn nộp bài. Số liệu là ví dụ minh họa.</p>
        <form onSubmit={submitEx} noValidate>
          {EXERCISES.map((x) => (
            <fieldset className="exercise" key={x.id} disabled={exSubmitted}>
              <legend>{x.title}</legend>
              <div className="source-doc">
                <p className="doc-label">Dữ liệu gốc: {x.source.title}</p>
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
              <p className="doc-label">Bản AI soạn. {x.intro}</p>
              <div className="doc-snippet">
                {x.lines.map((line, i) => {
                  const isAnswer = exSubmitted && i === x.answer;
                  const isWrongPick = exSubmitted && choices[x.id] === i && i !== x.answer;
                  return (
                    <label key={i} className={`snippet-line${choices[x.id] === i ? ' selected' : ''}${isAnswer ? ' correct' : ''}${isWrongPick ? ' wrong' : ''}`}>
                      <input type="radio" name={x.id} checked={choices[x.id] === i} onChange={() => setChoices({ ...choices, [x.id]: i })} />
                      <span className="line-no">({i + 1})</span> {line}
                      {isAnswer && <span className="mark"> ✓ Dòng có lỗi</span>}
                      {isWrongPick && <span className="mark"> Bạn đã chọn dòng này</span>}
                    </label>
                  );
                })}
              </div>
              {exSubmitted && <p className="explanation"><strong>Giải thích:</strong> {x.explanation}</p>}
            </fieldset>
          ))}
          {errorBox}
          <NavButtons onBack={exSubmitted ? undefined : () => go('se')} nextLabel={exSubmitted ? 'Tiếp tục' : 'Nộp bài'} />
        </form>
      </div>
    );
  }

  if (step === 'likert') {
    return (
      <div className="page narrow">
        {progress}
        <h1 ref={headingRef} tabIndex={-1}>Thriving, vai trò tương lai và công bằng</h1>
        <p>Bạn đồng ý với mỗi câu sau ở mức nào? (1 = rất không đồng ý, 5 = rất đồng ý)</p>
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
        <h1 ref={headingRef} tabIndex={-1}>Thời gian làm việc (tự báo cáo)</h1>
        <p className="muted">
          Đây là số bạn tự ước lượng. Số liệu chỉ được xem ở dạng tổng hợp và không bao giờ dùng để đánh giá cá nhân.
        </p>
        <form onSubmit={submitHours} noValidate>
          <div className="field">
            <label htmlFor="hs">Trung bình mỗi tuần, AI giúp bạn tiết kiệm bao nhiêu giờ? (Time Dividend, tự báo cáo)</label>
            <input id="hs" type="number" inputMode="decimal" min={0} max={60} step={0.5} value={hoursSaved} onChange={(e) => setHoursSaved(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="hv">Mỗi tuần bạn dành bao nhiêu giờ để kiểm tra kết quả AI? (tự báo cáo)</label>
            <input id="hv" type="number" inputMode="decimal" min={0} max={60} step={0.5} value={hoursVerifying} onChange={(e) => setHoursVerifying(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ts">
              So với trước chương trình, khoảng bao nhiêu % thời gian làm việc của bạn đã chuyển từ việc Category A (giấy tờ,
              tổng hợp) sang việc Category C (hiện trường, phối hợp, chịu trách nhiệm)? (0–100, tự báo cáo)
            </label>
            <input id="ts" type="number" inputMode="numeric" min={0} max={100} step={1} value={timeShift} onChange={(e) => setTimeShift(e.target.value)} />
          </div>
          <ChoiceGroup legend="Bạn học cách dùng AI chủ yếu từ đồng nghiệp hay từ trainer?" name="peer" value={peer}
            onChange={(v) => setPeer(v as 'colleague' | 'trainer')}
            options={[{ value: 'colleague', label: 'Đồng nghiệp' }, { value: 'trainer', label: 'Trainer' }]} />
          {errorBox}
          <NavButtons onBack={() => go('likert')} nextLabel="Gửi khảo sát" />
        </form>
      </div>
    );
  }

  return (
    <div className="page narrow center">
      <div className="logo-stage">
        <Logo className="stage-logo" />
      </div>
      <h1 ref={headingRef} tabIndex={-1}>Cảm ơn bạn đã tham gia</h1>
      <p>
        Câu trả lời đã được lưu ẩn danh trên trình duyệt này. Kết quả chỉ được xem theo nhóm từ 5 phản hồi trở lên và không
        dùng để đánh giá cá nhân.
      </p>
      <a className="btn btn-secondary" href="#/">Về trang chủ</a>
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

function NavButtons({ onBack, nextLabel = 'Tiếp tục' }: { onBack?: () => void; nextLabel?: string }) {
  return (
    <div className="button-row">
      {onBack && (
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Quay lại
        </button>
      )}
      <button type="submit" className="btn btn-primary">
        {nextLabel}
      </button>
    </div>
  );
}
