import AnonymityNotice from '../components/AnonymityNotice';

export default function Home() {
  return (
    <div className="page narrow">
      <h1>Đo lường chương trình chuyển đổi Human–AI</h1>
      <p className="lead">
        Trang này hỗ trợ đề xuất Human–AI Career Transition Programme cho kỹ sư kỹ thuật của Deo Ca Group. Kỹ sư trả lời một
        pulse survey ẩn danh vào các mốc baseline (tháng 0), tháng 6 và tháng 12. Hệ thống chỉ hiển thị kết quả tổng hợp
        theo nhóm, để ban dự án thấy chương trình có đang giúp kỹ sư tự tin hơn, kiểm tra kết quả AI tốt hơn, dành thời
        gian cho việc Category C và vẫn giữ được sức khỏe làm việc (thriving) hay không. Đây là bản mẫu dùng dữ liệu minh
        họa.
      </p>
      <div className="button-row">
        <a className="btn btn-primary" href="#/survey">Làm khảo sát</a>
        <a className="btn btn-secondary" href="#/results">Xem kết quả</a>
      </div>
      <AnonymityNotice />
    </div>
  );
}
