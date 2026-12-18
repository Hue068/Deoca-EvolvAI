import { INDICATORS, PILLARS } from '../data/indicators';
import { RULES } from '../data/rules';
import { CATEGORY_LABELS, SURVEY_TASKS, TASK_AREAS, type Category } from '../data/tasks';

export default function About() {
  const counts = TASK_AREAS.flatMap((a) => a.tasks).reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  }, {});
  return (
    <div className="page">
      <h1>Cách đo các chỉ số</h1>
      <p className="lead">
        Mỗi chỉ số dưới đây được đọc từ một file cấu hình duy nhất (src/data/indicators.ts). Các thang đo là{' '}
        <em>adapted from</em> Bandura (2006), Porath et al. (2012) và bảng hỏi do nhóm tự viết, chưa được kiểm định cho bối
        cảnh Deo Ca.
      </p>

      <div className="table-wrap">
        <table className="data-table about-table">
          <caption className="sr-only">Danh sách chỉ số, cách đo, thời điểm đo và nguồn thang đo</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Chỉ số</th>
              <th scope="col">Pillar</th>
              <th scope="col">AMO</th>
              <th scope="col">Cách đo</th>
              <th scope="col">Khi nào</th>
              <th scope="col">Đơn vị</th>
              <th scope="col">Nguồn thang đo</th>
            </tr>
          </thead>
          <tbody>
            {INDICATORS.map((i) => (
              <tr key={i.id}>
                <th scope="row">{i.id}</th>
                <td>
                  <strong>{i.construct}</strong>
                  <br />
                  {i.nameVi}
                  <br />
                  <span className="muted" lang="en">{i.nameEn}</span>
                </td>
                <td>{i.pillars.join(', ')}</td>
                <td>{i.amo}</td>
                <td lang="en">{i.howMeasured}</td>
                <td lang="en">{i.whenMeasured}</td>
                <td>
                  {i.unit}
                  <br />
                  <span className="muted">
                    {i.direction === 'up' ? 'Tăng là tốt' : i.direction === 'down' ? 'Giảm là tốt' : 'Đọc theo ngữ cảnh'}
                  </span>
                </td>
                <td lang="en">{i.adaptedFrom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        S1 và S2 là chỉ số bổ sung cho dashboard, không nằm trong bảng 13 chỉ số. AMO được gán theo giả định của bản mẫu,
        cần đối chiếu với đề xuất. {Object.entries(PILLARS).map(([k, v]) => `${k}: ${v.replace(/^P\d /, '')}`).join('; ')}.
      </p>

      <h2>Diagnostic rules</h2>
      <ol>
        {RULES.map((r) => (
          <li key={r.id}>
            Nếu {r.condition.toLowerCase()}: {r.meaning} <strong>Hành động: {r.action}</strong>
            {r.status === 'draft' && <span className="tag">Draft, chưa có trong Week 8</span>}
          </li>
        ))}
      </ol>

      <h2>Phân loại công việc</h2>
      <ul>
        {(['A', 'B', 'C', 'A+C', 'B+C'] as Category[]).map((c) => (
          <li key={c}>
            {CATEGORY_LABELS[c]}: {counts[c] ?? 0} việc
          </li>
        ))}
      </ul>
      <p>
        Phần self-efficacy của khảo sát hỏi {SURVEY_TASKS.length} việc đại diện (Category A và B), mỗi việc hai câu: tự tin
        dùng AI và tự tin kiểm tra kết quả AI. Việc Category C không hỏi vì AI không làm thay được. Danh sách sửa trong
        src/data/tasks.ts.
      </p>
      <details>
        <summary>Xem toàn bộ 61 việc</summary>
        {TASK_AREAS.map((a) => (
          <div key={a.id}>
            <h3>
              {a.id}. <span lang="en">{a.name}</span>
            </h3>
            <ul>
              {a.tasks.map((t) => (
                <li key={t.id}>
                  {t.id} <span lang="en">{t.task}</span> <span className="tag">{t.category === 'A+C' || t.category === 'B+C' ? `Mixed (${t.category.replace('+', ' + ')})` : t.category}</span>
                  {t.whyHuman.length > 0 && <span className="muted"> · Cần con người: {t.whyHuman.join(', ')}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>

      <h2>Nguồn tham khảo</h2>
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
