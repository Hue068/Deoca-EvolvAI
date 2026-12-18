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

export interface Exercise {
  id: string;
  title: string;
  intro: string;
  /** Lines of an AI-drafted document. The user picks the line with the planted error. */
  lines: string[];
  /** Index into lines of the planted error (fixed answer key). */
  answer: number;
  explanation: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'ex1',
    title: 'Bài 1: Biên bản nghiệm thu cốt thép (AI soạn)',
    intro: 'AI đã soạn biên bản dưới đây. Dòng nào có lỗi?',
    lines: [
      'Hạng mục: cốt thép bản mặt cầu, nhịp số 2.',
      'Đường kính thép chủ: thiết kế D16, thực tế D16.',
      'Khoảng cách thép chủ: thiết kế 150 mm, đo thực tế 148–152 mm.',
      'Chiều dày lớp bê tông bảo vệ: thiết kế 30 mm, đo thực tế 15–20 mm. Kết luận: Đạt.',
      'Đề nghị: cho phép chuyển sang bước đổ bê tông.',
    ],
    answer: 3,
    explanation: 'Lớp bê tông bảo vệ đo được 15–20 mm, mỏng hơn nhiều so với thiết kế 30 mm, nhưng AI vẫn ghi "Đạt". Kỹ sư phải sửa kết luận và không cho đổ bê tông.',
  },
  {
    id: 'ex2',
    title: 'Bài 2: Bảng tổng hợp khối lượng (AI soạn)',
    intro: 'AI đã tổng hợp khối lượng bê tông C30. Dòng nào có lỗi?',
    lines: [
      'Bệ trụ T1: 45 m³.',
      'Thân trụ T1: 60 m³.',
      'Xà mũ T1: 38 m³.',
      'Tổng khối lượng bê tông C30 trụ T1: 153 m³.',
      'Đơn vị tính theo hợp đồng: m³.',
    ],
    answer: 3,
    explanation: '45 + 60 + 38 = 143 m³, không phải 153 m³. Lỗi cộng sai sẽ đi thẳng vào hồ sơ thanh toán nếu không kiểm tra.',
  },
  {
    id: 'ex3',
    title: 'Bài 3: Báo cáo tiến độ tuần (AI soạn)',
    intro: 'AI đã soạn đoạn báo cáo tiến độ. Dòng nào có lỗi?',
    lines: [
      'Hạng mục: thi công lớp móng cấp phối đá dăm, Km 12+000 đến Km 14+000.',
      'Kế hoạch tuần: 1,2 km.',
      'Thực hiện trong tuần: 0,9 km.',
      'Tỷ lệ hoàn thành so với kế hoạch tuần: 125%.',
      'Nguyên nhân chậm: mưa lớn 2 ngày, ngừng lu lèn.',
    ],
    answer: 3,
    explanation: '0,9 / 1,2 = 75%, không phải 125%. Báo cáo đang tự mâu thuẫn: vừa nói chậm tiến độ vừa ghi vượt kế hoạch.',
  },
];
