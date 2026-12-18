import { MIN_REPORTING_SIZE } from '../data/config';

export default function AnonymityNotice() {
  return (
    <section className="notice" aria-labelledby="anon-title">
      <h2 id="anon-title">Cam kết ẩn danh</h2>
      <ul>
        <li>Không hỏi tên, email hay mã nhân viên. Không ghi IP, không dùng cookie, không lưu thời điểm trả lời.</li>
        <li>Chỉ hiển thị số liệu tổng hợp của nhóm từ {MIN_REPORTING_SIZE} phản hồi trở lên. Không có trang hay file nào liệt kê từng câu trả lời.</li>
        <li>Kết quả không dùng để đánh giá cá nhân, không xếp hạng người, đội hay công trường.</li>
        <li>Số giờ làm việc là số tự báo cáo và không bao giờ dùng để đánh giá cá nhân.</li>
      </ul>
    </section>
  );
}
