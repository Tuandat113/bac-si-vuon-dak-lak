# THUYẾT MINH Ý TƯỞNG DỰ THI
## CUỘC THI “AI INNOVATION CHALLENGE 2026 UDA DAKLAK – SEASON 1”

*(Bản nháp chuẩn hóa ≤ 5 trang A4 — Bạn chỉ cần điền thông tin cá nhân và sao chép vào biểu mẫu Google Docs của Ban tổ chức, sau đó chèn thêm 2–3 ảnh chụp màn hình từ Web App đã dựng)*

---

## 1. THÔNG TIN CHUNG
- **Tên sản phẩm dự thi:** **Bác Sĩ Vườn Đắk Lắk (Tây Nguyên AgriCare AI)** — Trợ lý AI chẩn đoán sâu bệnh, cảnh báo thời tiết và hỗ trợ canh tác bền vững cho nông dân trồng Cà phê, Sầu riêng, Hồ tiêu.
- **Chủ đề dự thi:** Chủ đề 2 – Ứng dụng AI phục vụ cộng đồng (Ứng dụng AI hỗ trợ nông nghiệp).
- **Hình thức sản phẩm:** Ứng dụng Web di động (Mobile-first PWA) tích hợp AI đa phương thức (Thị giác máy tính + Giọng nói tiếng Việt + Dữ liệu thời tiết thực tế).
- **Hình thức tham gia:** Cá nhân (01 sinh viên Trường Đại học Đông Á – Phân hiệu Đắk Lắk).
- **Thông tin thí sinh:**
  - Họ và tên: *[Điền họ tên của bạn]*
  - MSSV / Lớp / Ngành: *[Điền thông tin]*
  - Số điện thoại / Email: *[Điền thông tin]*

---

## 2. ĐẶT VẤN ĐỀ VÀ TÍNH CẤP THIẾT TẠI ĐẮK LẮK

Đắk Lắk là thủ phủ nông nghiệp của khu vực Tây Nguyên với ba loại cây công nghiệp và ăn quả chủ lực mang lại nguồn sinh kế chính cho hàng trăm nghìn hộ dân: **Cà phê, Sầu riêng và Hồ tiêu**. Tuy nhiên, quá trình canh tác của các nông hộ nhỏ lẻ hiện vẫn gặp 4 rào cản lớn gây thiệt hại kinh tế trực tiếp:

1. **Khó nhận diện chính xác sâu bệnh ở giai đoạn sớm:** Nhiều bệnh nguy hiểm tại Tây Nguyên (như rỉ sắt, nấm hồng cà phê; xì mủ *Phytophthora* sầu riêng; chết nhanh, chết chậm hồ tiêu) có dấu hiệu ban đầu dễ nhầm lẫn với thiếu dinh dưỡng. Nông dân thường mua thuốc theo kinh nghiệm truyền miệng, dẫn đến chữa sai bệnh, tốn chi phí và làm dịch bệnh lây lan nhanh.
2. **Rào cản sử dụng công nghệ ở nông dân lớn tuổi:** Các công cụ AI tổng quát (như ChatGPT) có giao diện chữ nhỏ, yêu cầu người dùng biết cách viết câu lệnh (prompt), thường trả lời dài dòng và chưa gắn sát với danh mục sâu bệnh cũng như tập quán canh tác tại Đắk Lắk.
3. **Phun thuốc không gắn với diễn biến thời tiết thực tế:** Tây Nguyên có đặc trưng mưa rào bất chợt vào mùa mưa; phun thuốc trước cơn mưa làm rửa trôi hoạt chất, gây lãng phí và tăng nguy cơ ô nhiễm nguồn nước.
4. **Pha thuốc theo cảm tính và thiếu ghi chép theo dõi:** Việc ước lượng sai liều lượng theo diện tích (sào/ha/số gốc) dễ gây cháy lá hoặc tồn dư thuốc bảo vệ thực vật (BVTV) vượt ngưỡng an toàn xuất khẩu.

Từ thực tiễn đó, việc xây dựng một trợ lý AI **dễ dùng như gọi người quen, hiểu đúng cây trồng Đắk Lắk và gắn chặt với thời tiết địa phương** là nhu cầu rất cấp thiết.

---

## 3. GIẢI PHÁP ĐỀ XUẤT VÀ ĐIỂM MỚI SÁNG TẠO

### 3.1. Mô tả 4 tính năng cốt lõi của sản phẩm
1. **Khám cây thông minh bằng Ảnh chụp + Giọng nói tiếng Việt:**
   - Nông dân chọn loại cây (**Cà phê / Sầu riêng / Hồ tiêu**), chụp ảnh lá, thân hoặc quả bị bệnh và có thể bấm nút micro để **nói thêm triệu chứng bằng tiếng Việt**.
   - Hệ thống trả về **Phiếu Chẩn Đoán chuẩn hóa** gồm: Tên bệnh, độ tin cậy (%), mức độ nghiêm trọng (Nhẹ / Trung bình / Nặng), dấu hiệu AI quan sát được, **Phác đồ Hữu cơ – Sinh học (ưu tiên hàng đầu)**, **Phác đồ Hóa học (chỉ dùng khi nặng)** kèm thời gian cách ly tối thiểu.
   - Tích hợp nút **🔊 Nghe đọc kết quả bằng giọng nói** giúp nông dân lớn tuổi dễ tiếp cận mà không phải đọc chữ nhỏ.
2. **Cảnh báo thời tiết & Lịch phun thuốc theo 8 khu vực trọng điểm Đắk Lắk:**
   - Kết nối trực tiếp dữ liệu thời tiết thực tế (Open-Meteo API) cho 8 địa bàn: *TP. Buôn Ma Thuột, TX. Buôn Hồ, H. Krông Pắk, H. Cư M'gar, H. Ea H'leo, H. Krông Năng, H. Cư Kuin, H. Krông Ana*.
   - Tự động tính toán **khuyến nghị phun thuốc** (cảnh báo hoãn phun nếu 12 giờ tới xác suất mưa ≥ 60% hoặc mưa > 2mm) và **cảnh báo nguy cơ bùng phát nấm bệnh** khi độ ẩm cao kéo dài.
3. **Công cụ tính liều lượng pha thuốc chuẩn xác:**
   - Tự động liên kết từ Phiếu Chẩn Đoán: nông dân chỉ cần nhập **số gốc cây, số sào (1.000 m²) hoặc héc-ta** và chọn bình 16L / phuy 200L → hệ thống tính ngay lượng nước, số bình và lượng thuốc (ml/gram) cần pha.
4. **Nhật ký sức khỏe vườn & Cẩm nang 18 bệnh tra cứu Offline:**
   - Lưu lịch sử chẩn đoán ngay trên điện thoại (không yêu cầu đăng ký tài khoản phức tạp) để theo dõi cây sau 5–7 ngày.
   - Tích hợp sẵn **Cẩm nang 18 bệnh trọng điểm tại Đắk Lắk** có thể tra cứu ngay cả khi vào rẫy mất sóng 4G.

### 3.2. Điểm khác biệt so với việc hỏi Chatbot AI thông thường
- **Kiến trúc Structured Vision + Lightweight RAG chuyên sâu Đắk Lắk:** Thay vì hỏi AI tự do dễ "ảo giác", hệ thống tiêm trực tiếp kho tri thức chuẩn hóa 18 bệnh cây Đắk Lắk (lọc theo đúng loại cây) kết hợp thời tiết địa phương và ép AI trả về dữ liệu JSON cấu trúc chặt chẽ.
- **Cơ chế an toàn & chống đoán bừa:** Tự động từ chối ảnh mờ/không phải cây trồng; bật cảnh báo vàng khi độ tin cậy < 60%; luôn ưu tiên biện pháp hữu cơ và hiển thị khuyến cáo thời gian cách ly thuốc BVTV.
- **Trải nghiệm Mobile-first không rào cản:** Nén ảnh tự động (< 800KB) tối ưu cho mạng 4G vùng rẫy; nút bấm lớn, độ tương phản cao, hỗ trợ nghe – nói tiếng Việt.

---

## 4. KIẾN TRÚC KỸ THUẬT VÀ GIAO DIỆN BẢN MẪU

### 4.1. Kiến trúc hệ thống
- **Frontend & Backend API:** Next.js 15 (App Router, TypeScript) + Tailwind CSS, đóng gói dạng Web App di động (PWA), triển khai HTTPS miễn phí trên Vercel (hỗ trợ đầy đủ Camera và Microphone trên điện thoại).
- **Lõi trí tuệ nhân tạo:** Google Gemini 2.5 Flash (Multimodal Vision) kết hợp Structured JSON Output và kho tri thức khuyến nông `diseases.json` (18 bệnh: 6 Cà phê, 6 Sầu riêng, 6 Hồ tiêu).
- **Dịch vụ dữ liệu & Tương tác:** Open-Meteo API (thời tiết 3 ngày + theo giờ), Web Speech API (`vi-VN` cho nhận diện giọng nói và đọc kết quả), lưu trữ cục bộ `localStorage` cho Nhật ký vườn.

*(Chèn 2–3 ảnh chụp màn hình giao diện thật của Web App tại đây: Màn hình Khám cây, Phiếu Chẩn Đoán kèm nút Nghe đọc kết quả, và Màn hình Thời tiết Đắk Lắk / Tính liều pha thuốc)*

---

## 5. KẾ HOẠCH TRIỂN KHAI, THỬ NGHIỆM VÀ TÁC ĐỘNG CỘNG ĐỒNG

### 5.1. Lộ trình thực hiện
- **Vòng 1 (08/12 – 16/12/2026):** Hoàn thiện thuyết minh ý tưởng, xây dựng kho tri thức 18 bệnh Đắk Lắk, hoàn thiện khung Web App và kiểm thử tự động các mô-đun cốt lõi (tính liều lượng, cảnh báo thời tiết, chuẩn hóa kết quả AI, nhật ký).
- **Vòng 2 (19/12/2026 – 03/01/2027):** Triển khai bản mẫu chạy thực tế trên điện thoại (HTTPS), thực hiện thử nghiệm trên **35–50 ảnh thực tế** (30–45 ảnh bệnh Cà phê, Sầu riêng, Hồ tiêu + 5 ảnh nhiễu) để đo **Độ chính xác (%)**, **Thời gian phản hồi (giây)** và **Tỷ lệ từ chối ảnh lỗi (%)**; khảo sát trải nghiệm 5–10 nông dân/người dùng thật và quay Video giới thiệu ≤ 3 phút.
- **Vòng 3 (04/01 – 09/01/2027):** Tinh chỉnh giao diện theo góp ý chuyên môn và trình diễn trực tiếp trên điện thoại tại Chung kết Hội trường Edison.

### 5.2. Tác động cộng đồng và khả năng mở rộng
- **Hiệu quả kinh tế – môi trường:** Giúp nông dân phát hiện bệnh sớm, tránh phun thuốc sai thời điểm mưa, giảm lạm dụng thuốc hóa học nhờ ưu tiên phác đồ hữu cơ và tính liều chuẩn — hướng tới nông sản Đắk Lắk sạch, đạt chuẩn xuất khẩu.
- **Chi phí vận hành thấp, dễ nhân rộng:** Sử dụng hạ tầng web nhẹ và các API có gói miễn phí/chi phí thấp, không cần mua thiết bị phần cứng đắt tiền; có thể mở rộng thêm cây bơ, mắc ca, kết nối cán bộ khuyến nông xã/hợp tác xã và tích hợp bản đồ cảnh báo dịch hại cộng đồng trong tương lai.
