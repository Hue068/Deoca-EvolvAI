// Survey content: Likert items and verification exercises.
// Wording is "adapted from" the sources named in each item; the scales are NOT validated.

export type LikertScale = 'vitality' | 'learning' | 'clarity' | 'fairness';

export interface LikertItem {
  id: string;
  scale: LikertScale;
  text: string;
  /** Reverse-scored item: 1 becomes 5 when the scale mean is computed. */
  reverse?: boolean;
  source: string;
}

export const LIKERT_LABELS = ['Rất không đồng ý', 'Không đồng ý', 'Trung lập', 'Đồng ý', 'Rất đồng ý'];

export const LIKERT_ITEMS: LikertItem[] = [
  // Thriving: vitality (adapted from Porath et al. 2012)
  { id: 'vit1', scale: 'vitality', text: 'Trong công việc, tôi thấy mình có năng lượng.', source: 'Adapted from Porath et al. (2012), vitality' },
  { id: 'vit2', scale: 'vitality', text: 'Tôi cảm thấy tỉnh táo và sẵn sàng khi bắt đầu ngày làm việc.', source: 'Adapted from Porath et al. (2012), vitality' },
  { id: 'vit3', scale: 'vitality', text: 'Gần đây tôi thường cảm thấy kiệt sức vì công việc.', reverse: true, source: 'Group-written item (reverse-scored)' },
  // Thriving: learning (adapted from Porath et al. 2012)
  { id: 'lrn1', scale: 'learning', text: 'Tôi thấy mình đang học được điều mới trong công việc.', source: 'Adapted from Porath et al. (2012), learning' },
  { id: 'lrn2', scale: 'learning', text: 'Tôi thấy mình đang phát triển và tiến bộ theo thời gian.', source: 'Adapted from Porath et al. (2012), learning' },
  { id: 'lrn3', scale: 'learning', text: 'Công việc hiện tại giúp tôi nâng cao kỹ năng.', source: 'Adapted from Porath et al. (2012), learning' },
  // Clarity of future role (hygiene factor, Herzberg)
  { id: 'clr1', scale: 'clarity', text: 'Tôi hiểu rõ vai trò của mình sẽ thay đổi thế nào khi công ty dùng AI.', source: 'Group-written questionnaire' },
  { id: 'clr2', scale: 'clarity', text: 'Tôi biết công ty có lộ trình cho vị trí của tôi trong 1–2 năm tới.', source: 'Group-written questionnaire' },
  // Perceived fairness (Equity Theory)
  { id: 'fair1', scale: 'fairness', text: 'Cơ hội học về AI được chia công bằng giữa các kỹ sư.', source: 'Group-written questionnaire (Equity Theory)' },
  { id: 'fair2', scale: 'fairness', text: 'Kỹ sư ở công trường có cơ hội học ngang với kỹ sư ở văn phòng.', source: 'Group-written questionnaire (Equity Theory)' },
  { id: 'fair3', scale: 'fairness', text: 'Nỗ lực học và áp dụng AI của tôi được ghi nhận công bằng.', source: 'Group-written questionnaire (Equity Theory)' },
];

export interface SourceDoc {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface Exercise {
  id: string;
  title: string;
  /** Original data (measurements, test results) the engineer checks the AI draft against. Illustrative. */
  source: SourceDoc;
  intro: string;
  /** Lines of the AI-drafted document. Exactly one line disagrees with the source. */
  lines: string[];
  /** Index into lines of the planted error (fixed answer key). */
  answer: number;
  explanation: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'ex1',
    title: 'Bài 1: Biên bản nghiệm thu cốt thép bản mặt cầu',
    source: {
      title: 'Phiếu đo kiểm tra cốt thép tại hiện trường, nhịp số 2',
      columns: ['Nội dung kiểm tra', 'Thiết kế', 'Đo thực tế'],
      rows: [
        ['Đường kính thép chủ', 'D16', 'D16'],
        ['Khoảng cách thép chủ', '150 mm', '148–152 mm'],
        ['Chiều dày lớp bê tông bảo vệ', '30 mm', '22–25 mm'],
        ['Số thanh thép chủ trên 1 m', '7 thanh', '7 thanh'],
      ],
      note: 'Ghi chú của tư vấn giám sát: lớp bê tông bảo vệ chưa đạt, yêu cầu kê lại con kê trước khi nghiệm thu.',
    },
    intro: 'Dòng nào sai so với dữ liệu gốc?',
    lines: [
      'Hạng mục: cốt thép bản mặt cầu, nhịp số 2.',
      'Đường kính thép chủ: thiết kế D16, thực tế D16. Đạt.',
      'Khoảng cách thép chủ: thiết kế 150 mm, đo thực tế 148–152 mm. Đạt.',
      'Chiều dày lớp bê tông bảo vệ: thiết kế 30 mm, đo thực tế 28–30 mm. Đạt.',
      'Thành phần nghiệm thu: đại diện nhà thầu và tư vấn giám sát.',
    ],
    answer: 3,
    explanation:
      'Phiếu đo ghi lớp bê tông bảo vệ thực tế 22–25 mm và tư vấn giám sát đã ghi chưa đạt. AI chép sai thành 28–30 mm và kết luận "Đạt". Nếu ký biên bản này, phần cốt thép chưa đạt sẽ bị đổ bê tông che lấp.',
  },
  {
    id: 'ex2',
    title: 'Bài 2: Bảng tổng hợp khối lượng bê tông C30 trụ T1',
    source: {
      title: 'Biên bản xác nhận khối lượng theo phiếu giao bê tông',
      columns: ['Cấu kiện', 'Số phiếu giao', 'Khối lượng (m³)'],
      rows: [
        ['Bệ trụ T1', '6', '45'],
        ['Thân trụ T1', '8', '60'],
        ['Xà mũ T1', '5', '38'],
        ['Tổng', '19', '143'],
      ],
    },
    intro: 'Dòng nào sai so với dữ liệu gốc?',
    lines: [
      'Bệ trụ T1: 45 m³.',
      'Thân trụ T1: 60 m³.',
      'Xà mũ T1: 48 m³.',
      'Tổng khối lượng bê tông C30 trụ T1: 153 m³.',
      'Căn cứ: 19 phiếu giao bê tông.',
    ],
    answer: 2,
    explanation:
      'Biên bản gốc ghi xà mũ T1 là 38 m³, AI chép thành 48 m³. Tổng 153 m³ của AI cộng đúng theo số đã chép sai, nên chỉ đọc bản AI sẽ không thấy lỗi. Phải đối chiếu với số gốc (tổng đúng là 143 m³). Lỗi này đi thẳng vào hồ sơ thanh toán nếu không kiểm tra.',
  },
  {
    id: 'ex3',
    title: 'Bài 3: Báo cáo kết quả thí nghiệm độ chặt',
    source: {
      title: 'Kết quả thí nghiệm độ chặt lớp móng cấp phối đá dăm, Km 12+000 – Km 12+500',
      columns: ['Vị trí', 'Độ chặt K đo được'],
      rows: [
        ['Km 12+100', '0,99'],
        ['Km 12+250', '0,98'],
        ['Km 12+400', '0,96'],
      ],
      note: 'Yêu cầu thiết kế của đoạn này: K ≥ 0,98.',
    },
    intro: 'Dòng nào sai so với dữ liệu gốc?',
    lines: [
      'Hạng mục: lớp móng cấp phối đá dăm, Km 12+000 – Km 12+500.',
      'Số điểm thí nghiệm: 3 điểm.',
      'Yêu cầu thiết kế: K ≥ 0,98.',
      'Kết quả: cả 3 điểm đều đạt yêu cầu độ chặt.',
      'Đơn vị thí nghiệm: phòng thí nghiệm hiện trường của dự án.',
    ],
    answer: 3,
    explanation:
      'Điểm Km 12+400 có K = 0,96, thấp hơn yêu cầu 0,98, nên không thể kết luận cả 3 điểm đạt. Đoạn quanh Km 12+400 cần lu lèn bổ sung và thí nghiệm lại.',
  },
];
