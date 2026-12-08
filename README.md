# 🌿 Bác Sĩ Vườn Đắk Lắk (Tây Nguyên AgriCare AI)

Ứng dụng Web di động (Mobile-first PWA) hỗ trợ nông dân Đắk Lắk chẩn đoán sâu bệnh **Cà phê, Sầu riêng, Hồ tiêu** bằng AI đa phương thức (Ảnh + Giọng nói tiếng Việt), cảnh báo thời tiết & nấm bệnh theo 8 khu vực Đắk Lắk, tính liều lượng pha thuốc và lưu nhật ký vườn.

Dự án dự thi **AI Innovation Challenge 2026 UDA Đắk Lắk – Season 1** (Chủ đề 2: Ứng dụng AI phục vụ cộng đồng).

## Tính năng chính
1. **Khám cây bằng Ảnh + Giọng nói (`/`):** Chụp ảnh lá/thân/quả, nói thêm triệu chứng bằng tiếng Việt (`vi-VN`), AI (Gemini 2.5 Flash + RAG 18 bệnh Đắk Lắk) trả về Phiếu Chẩn Đoán chuẩn hóa (Hữu cơ ưu tiên, Hóa học khi nặng, liều pha, thời gian cách ly) + nút **Nghe đọc kết quả** + **Chế độ Demo** phòng sự cố mạng khi thuyết trình.
2. **Thời tiết & Lịch phun thuốc (`/weather`):** Dữ liệu thực tế từ Open-Meteo cho 8 địa bàn Đắk Lắk (Buôn Ma Thuột, Krông Pắk, Cư M'gar, Ea H'leo, Buôn Hồ, Krông Năng, Cư Kuin, Krông Ana), tự cảnh báo nên/không nên phun thuốc và nguy cơ nấm bệnh.
3. **Tính liều lượng pha thuốc (`/calculator`):** Quy đổi nhanh theo số gốc/trụ, sào (1.000 m²) hoặc ha sang lượng nước, số bình 16L / phuy 200L và lượng thuốc.
4. **Nhật ký vườn & Cẩm nang 18 bệnh (`/journal`):** Lưu lịch sử chẩn đoán trực tiếp trên điện thoại và tra cứu 18 bệnh cây Đắk Lắk ngay cả khi không có mạng.

## Hướng dẫn chạy trên máy cá nhân

1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Tạo file `.env.local` từ `.env.example` và điền API Key miễn phí từ [Google AI Studio](https://aistudio.google.com/apikey):
   ```env
   GEMINI_API_KEY=your_key_here
   ```
   *(Lưu ý: Nếu chưa có API Key, bạn vẫn có thể mở app và bấm nút **"Thử mẫu Demo"** để trải nghiệm đầy đủ giao diện, giọng đọc, thời tiết thật, tính liều và nhật ký).*
3. Chạy ứng dụng:
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:3000`.
4. Chạy kiểm thử tự động:
   ```bash
   npm test
   ```

## Tài liệu cuộc thi đi kèm
- Đặc tả thiết kế: `docs/superpowers/specs/2026-12-08-daklak-agri-ai-design.md`
- Kế hoạch triển khai: `docs/superpowers/plans/2026-12-08-daklak-agri-ai.md`
- Bản nháp Thuyết minh Vòng 1 (≤ 5 trang): `docs/vong-1-thuyet-minh-y-tuong.md`
