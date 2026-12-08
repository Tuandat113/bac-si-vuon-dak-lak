# Đặc tả Thiết kế Sản phẩm: Bác Sĩ Vườn Đắk Lắk (Tây Nguyên AgriCare AI)

- **Ngày tạo:** 2026-12-08
- **Cuộc thi:** AI Innovation Challenge 2026 UDA Đắk Lắk – Season 1
- **Chủ đề:** Chủ đề 2 – Ứng dụng AI phục vụ cộng đồng (Hỗ trợ nông nghiệp)
- **Hình thức tham gia:** Cá nhân (01 sinh viên)
- **Mục tiêu tiến độ:**
  - **Vòng 1 (Hạn 17:00 ngày 16/12/2026):** Hoàn thiện Thuyết minh ý tưởng (tối đa 5 trang) kèm ảnh minh họa giao diện/prototype sớm.
  - **Vòng 2 (Hạn 03/01/2027):** Hoàn thiện Web App Prototype vận hành thực tế, Báo cáo thử nghiệm (30–45 ảnh bệnh thực tế + khảo sát người dùng) và Video giới thiệu (tối đa 3 phút).
  - **Vòng 3 (Dự kiến 09/01/2027):** Demo trực tiếp trên điện thoại tại Hội trường Edison, ĐH Đông Á – Phân hiệu Đắk Lắk.

---

## 1. Bối cảnh, Vấn đề & Định vị Sản phẩm

### 1.1. Nỗi đau thực tế tại Đắk Lắk
Đắk Lắk là vùng trọng điểm sản xuất **Cà phê, Sầu riêng và Hồ tiêu** của cả nước. Tuy nhiên, nông hộ nhỏ lẻ vẫn đối mặt với 4 vấn đề lớn:
1. **Nhận diện sai hoặc trễ sâu bệnh:** Nhiều bệnh có biểu hiện ban đầu tương tự nhau (ví dụ: vàng lá do thiếu dinh dưỡng vs thối rễ/tuyến trùng), dẫn đến mua sai thuốc, lãng phí chi phí và làm bệnh lan rộng.
2. **Rào cản công nghệ với nông dân lớn tuổi:** Các công cụ AI phổ thông (như ChatGPT) trả lời dài dòng, chữ nhỏ, đòi hỏi biết cách đặt câu hỏi (prompt) và không gắn với đặc thù nông nghiệp địa phương.
3. **Phun thuốc sai thời điểm thời tiết:** Thời tiết Tây Nguyên mưa đột ngột theo mùa; phun thuốc ngay trước mưa làm rửa trôi thuốc, tốn kém và ô nhiễm môi trường.
4. **Pha sai liều lượng & thiếu theo dõi:** Pha thuốc theo cảm tính dễ gây cháy lá hoặc tồn dư thuốc bảo vệ thực vật (BVTV) vượt mức cho phép.

### 1.2. Định vị & Điểm khác biệt (Value Proposition)
**Bác Sĩ Vườn Đắk Lắk** là ứng dụng web di động (Mobile-first PWA) chuyên biệt cho 3 cây trồng chủ lực Đắk Lắk (**Cà phê, Sầu riêng, Hồ tiêu**).

Điểm khác biệt cốt lõi so với việc gửi ảnh cho Chatbot AI thông thường:
- **Chẩn đoán có cấu trúc kết hợp Tri thức khuyến nông Tây Nguyên (Structured Vision + Lightweight RAG):** Đối chiếu trực tiếp với kho tri thức chuẩn hóa 18 bệnh trọng điểm tại Đắk Lắk để trả về Phiếu Chẩn Đoán rõ ràng (tên bệnh, mức độ, phác đồ Hữu cơ vs Hóa học, hoạt chất, thời gian cách ly).
- **Ngữ cảnh thời tiết thực tế theo Huyện Đắk Lắk:** Tích hợp dữ liệu mưa/độ ẩm 72 giờ tới để cảnh báo nguy cơ bùng phát nấm bệnh và khuyên thời điểm phun thuốc phù hợp.
- **Tương tác thân thiện nông dân:** Chữ lớn, nút bấm to, hỗ trợ **nhập triệu chứng bằng giọng nói tiếng Việt** và **nghe đọc kết quả (Text-to-Speech)**, không yêu cầu đăng ký tài khoản.
- **Công cụ thực hành đi kèm:** Bộ tính liều lượng thuốc theo số gốc cây/diện tích và Nhật ký theo dõi sức khỏe vườn lưu trực tiếp trên điện thoại.

---

## 2. Phạm vi Tính năng MVP (4 Mô-đun Cốt lõi)

### Mô-đun 1: Khám cây bằng Ảnh + Giọng nói (Core)
- **Đầu vào:**
  - Chọn loại cây: `Cà phê` | `Sầu riêng` | `Hồ tiêu`.
  - Chụp ảnh trực tiếp từ camera điện thoại hoặc chọn từ thư viện (hỗ trợ sẵn **3 ảnh mẫu Demo Mode** cho mỗi loại cây để thử nhanh/phòng sự cố ánh sáng khi thuyết trình).
  - Mô tả triệu chứng bổ sung: Nhập bằng giọng nói tiếng Việt (`Web Speech API`) hoặc gõ chữ (không bắt buộc).
- **Đầu ra (Phiếu Chẩn Đoán trực quan):**
  - Tên bệnh, tên khoa học (nếu có), độ tin cậy (`0–100%`), mức độ nghiêm trọng (`Nhẹ` / `Trung bình` / `Nặng`).
  - Các dấu hiệu AI quan sát được trên ảnh.
  - **Phác đồ Hữu cơ / Sinh học** (hiển thị ưu tiên hàng đầu).
  - **Phác đồ Hóa học** (hoạt chất khuyến cáo, dùng khi bệnh nặng) + **Thời gian cách ly (ngày)** + cảnh báo an toàn BVTV.
  - **Lời khuyên theo thời tiết hiện tại của huyện đã chọn.**
  - Nút **🔊 Nghe đọc kết quả** đọc tóm tắt tự nhiên, ngắn gọn bằng tiếng Việt.

### Mô-đun 2: Cảnh báo Thời tiết & Lịch phun thuốc theo Huyện Đắk Lắk
- Chọn 1 trong 8 khu vực trọng điểm của Đắk Lắk (gắn sẵn tọa độ GPS):
  - TP. Buôn Ma Thuột, TX. Buôn Hồ, H. Krông Pắk, H. Cư M'gar, H. Ea H'leo, H. Krông Năng, H. Cư Kuin, H. Krông Ana.
- Lấy dữ liệu thời tiết hiện tại và dự báo 3 ngày (nhiệt độ, độ ẩm, xác suất mưa, lượng mưa mm) từ **Open-Meteo API**.
- **Luật tính cảnh báo minh bạch (Rule-based):**
  - *Cảnh báo phun thuốc:* Nếu xác suất mưa ≥ 60% hoặc lượng mưa > 2mm trong 12 giờ tới → **Không nên phun thuốc** (nguy cơ rửa trôi); ngược lại → **Thuận lợi để phun thuốc**.
  - *Nguy cơ nấm bệnh:* Nếu độ ẩm trung bình ≥ 80% liên tục và có mưa → **Nguy cơ cao** (nhắc kiểm tra rỉ sắt cà phê, *Phytophthora* sầu riêng, chết nhanh hồ tiêu).

### Mô-đun 3: Công cụ Tính liều lượng pha thuốc / phân bón
- Gắn trực tiếp ngay dưới Phiếu Chẩn Đoán (tự điền định mức chuẩn của bệnh vừa chẩn đoán) và có thể mở độc lập.
- Người dùng nhập: **Số gốc cây** hoặc **Diện tích (sào = 1.000 m² hoặc ha = 10.000 m²)** và dung tích bình phun (mặc định **bình 16 lít** hoặc **phuy 200 lít**).
- Tự động tính ra: Tổng lượng nước cần pha (lít), số bình/phuy cần phun, và tổng lượng thuốc (ml hoặc gram).

### Mô-đun 4: Nhật ký Sức khỏe Vườn & Cẩm nang 18 Bệnh (Offline-ready)
- **Nhật ký vườn:** Lưu tự động hoặc theo nút "Lưu vào nhật ký" vào `localStorage` / `IndexedDB` (ảnh nén dạng thumbnail, ngày giờ, loại cây, tên bệnh, mức độ, ghi chú xử lý) để đối chiếu sau 5–7 ngày.
- **Cẩm nang bệnh cây Đắk Lắk:** Cho phép tra cứu nhanh 18 bệnh trọng điểm ngay cả khi ngoài rẫy bị yếu/mất mạng.

---

## 3. Kiến trúc Hệ thống & Luồng Dữ liệu

### 3.1. Công nghệ sử dụng (Tech Stack)
- **Frontend & API Server:** Next.js 15 (App Router) + TypeScript + Tailwind CSS (Mobile-first UI, PWA manifest).
- **AI Multimodal:** Google Gemini API (`gemini-2.5-flash`) thông qua `@google/genai` SDK ở phía server (`/api/diagnose`) để bảo mật tuyệt đối `GEMINI_API_KEY`.
- **Thời tiết:** Open-Meteo Forecast API (miễn phí, không cần key, gọi trực tiếp hoặc cache 30 phút ở `/api/weather`).
- **Giọng nói:** Browser Web Speech API (`SpeechRecognition` cho nhập giọng nói và `speechSynthesis` cho đọc kết quả `vi-VN`).
- **Lưu trữ cục bộ:** `IndexedDB` (hoặc `localStorage` cho metadata + ảnh thumbnail nén < 80KB).
- **Triển khai (Deploy):** Vercel (Free Tier) — hỗ trợ HTTPS mặc định (bắt buộc để trình duyệt điện thoại cấp quyền Camera và Microphone).

### 3.2. Cấu trúc Thư mục & Tách biệt Trách nhiệm (Module Boundaries)
```text
src/
├── app/
│   ├── page.tsx                 # Trang chủ: Khám cây (Ảnh + Giọng nói) & Thời tiết nhanh
│   ├── weather/page.tsx         # Dự báo 3 ngày & Cảnh báo nấm bệnh theo huyện Đắk Lắk
│   ├── calculator/page.tsx      # Công cụ tính liều lượng pha thuốc
│   ├── journal/page.tsx         # Nhật ký vườn & Cẩm nang 18 bệnh
│   └── api/
│       ├── diagnose/route.ts    # Endpoint nhận ảnh + ngữ cảnh → gọi Gemini Structured Output
│       └── weather/route.ts     # Endpoint lấy & tính cảnh báo thời tiết từ Open-Meteo
├── data/
│   ├── daklak-locations.ts      # Danh sách 8 khu vực Đắk Lắk + tọa độ lat/lon
│   ├── diseases.json            # Kho tri thức chuẩn hóa 18 bệnh (6 Cà phê, 6 Sầu riêng, 6 Hồ tiêu)
│   └── demo-samples.ts          # 3 ảnh mẫu demo sẵn cho hội trường
├── lib/
│   ├── ai/diagnose-service.ts   # Prompt builder, RAG injector (lọc bệnh theo cây), JSON schema validator
│   ├── weather/risk-engine.ts   # Hàm thuần tính mức độ rủi ro nấm bệnh & khuyến nghị phun thuốc
│   ├── calculator/dosage.ts     # Hàm thuần tính lượng nước, số bình, lượng thuốc theo diện tích/số cây
│   ├── image/compress.ts        # Nén ảnh phía client (< 800KB cho upload, < 80KB cho nhật ký)
│   └── storage/journal.ts       # CRUD Nhật ký vườn trên trình duyệt
└── components/                  # Các UI component mobile-first (nút lớn, chữ rõ, độ tương phản cao)
```

### 3.3. Kho tri thức 18 Bệnh Trọng điểm Đắk Lắk (`src/data/diseases.json`)
- **Cà phê (6 bệnh):** Rỉ sắt (*Hemileia vastatrix*), Nấm hồng (*Corticium salmonicolor*), Đốm mắt cua (*Cercospora coffeicola*), Thán thư khô cành khô quả (*Colletotrichum*), Rệp sáp hại rễ/chùm quả, Mọt đục cành.
- **Sầu riêng (6 bệnh):** Xì mủ thối thân/thối trái (*Phytophthora palmivora*), Cháy lá chết ngọn (*Rhizoctonia solani*), Đốm rong, Thán thư lá/trái, Rầy xanh/Rầy phấn, Nhện đỏ.
- **Hồ tiêu (6 bệnh):** Chết nhanh (*Phytophthora capsici*), Chết chậm (tuyến trùng + *Fusarium*), Thán thư tiêu, Đốm tảo, Rệp sáp gốc, Bọ xít lưới.

Mỗi bản ghi bệnh trong `diseases.json` có cấu trúc:
```json
{
  "id": "coffee-leaf-rust",
  "crop": "coffee",
  "name": "Bệnh rỉ sắt cà phê",
  "scientificName": "Hemileia vastatrix",
  "keySymptoms": ["Đốm tròn màu vàng cam dạng bột ở mặt dưới lá", "Mặt trên lá xuất hiện vết vàng nhạt tương ứng", "Lá rụng sớm làm suy cây"],
  "favorableWeather": "Độ ẩm cao >80%, mưa nhiều, nhiệt độ 21–25°C",
  "organicTreatment": ["Tỉa cành tạo tán thông thoáng", "Phun chế phẩm sinh học chứa nấm đối kháng hoặc dung dịch Bordeaux đúng liều"],
  "chemicalTreatment": {
    "activeIngredients": ["Hexaconazole", "Azoxystrobin + Difenoconazole", "Propiconazole"],
    "dosagePer16L": 20,
    "unit": "ml",
    "preHarvestIntervalDays": 14
  }
}
```

### 3.4. Hợp đồng JSON phản hồi của `/api/diagnose`
Gemini API được cấu hình `responseMimeType: "application/json"` kèm schema cố định:
```json
{
  "isValidImage": true,
  "invalidReason": "",
  "matchedDiseaseId": "coffee-leaf-rust",
  "diseaseName": "Bệnh rỉ sắt cà phê",
  "confidence": 88,
  "severity": "medium",
  "observedSymptoms": ["Mặt dưới lá có nhiều ổ bào tử màu vàng cam đặc trưng"],
  "alternativeDiagnosis": "Bệnh đốm mắt cua (nếu vết bệnh có tâm xám viền nâu)",
  "organicPlan": ["..."],
  "chemicalPlan": ["..."],
  "dosagePer16L": 20,
  "dosageUnit": "ml",
  "preHarvestIntervalDays": 14,
  "weatherAdvice": "Krông Pắk chiều nay có xác suất mưa 75%, nên đợi sáng mai trời nắng ráo mới phun thuốc.",
  "spokenSummary": "Cây cà phê của bác có dấu hiệu bị bệnh rỉ sắt mức độ trung bình. Hiện tại khu vực sắp có mưa nên chưa vội phun thuốc, bác chờ trời nắng ráo rồi tỉa cành thoáng và phun đúng liều hướng dẫn nhé."
}
```

---

## 4. Xử lý Lỗi, Trường hợp Biên & An toàn

1. **Ảnh không hợp lệ / quá mờ / không phải cây trồng:** `isValidImage: false` → Hiển thị thẻ hướng dẫn chụp lại (giữ khoảng cách 15–25cm, đủ sáng, rõ mặt lá/vết bệnh).
2. **Độ tin cậy thấp (`confidence < 60`):** Hiển thị cảnh báo màu vàng *"Độ chắc chắn chưa cao"*, trình bày kèm `alternativeDiagnosis` và khuyến nghị chụp thêm góc khác hoặc hỏi cán bộ khuyến nông.
3. **Trình duyệt không hỗ trợ Voice API:** Ẩn nút micro/loa một cách mượt mà (progressive enhancement), giữ nguyên chức năng gõ chữ và đọc văn bản cỡ lớn.
4. **Lỗi mạng / Quá giới hạn API:** Hiển thị thông báo tiếng Việt dễ hiểu + nút thử lại; Nhật ký vườn và Cẩm nang 18 bệnh vẫn truy cập bình thường.
5. **An toàn thuốc BVTV:** Mọi Phiếu Chẩn Đoán đều hiển thị khung lưu ý: *"Thông tin mang tính hỗ trợ kỹ thuật; luôn đọc kỹ hướng dẫn trên bao bì sản phẩm và tuân thủ thời gian cách ly trước thu hoạch."*

---

## 5. Kế hoạch Kiểm thử & Tiêu chuẩn Đánh giá (Cho Báo cáo Vòng 2)

### 5.1. Kiểm thử Phần mềm (Unit & Integration Tests)
- Test hàm `dosage.ts`: Kiểm tra độ chính xác quy đổi diện tích (sào, ha, số gốc) sang số bình 16L / phuy 200L và lượng thuốc, xử lý đầu vào bằng 0 hoặc số âm.
- Test hàm `risk-engine.ts`: Kiểm tra ngưỡng xác suất mưa (≥ 60%), lượng mưa (> 2mm) và độ ẩm (≥ 80%).
- Test schema validation của `/api/diagnose` với dữ liệu hợp lệ, dữ liệu thiếu trường và ảnh không hợp lệ.

### 5.2. Thử nghiệm AI Thực tế (Số liệu cho Báo cáo Vòng 2)
- Tập kiểm thử gồm **35–50 ảnh**:
  - 30–45 ảnh bệnh thực tế chia đều cho **Cà phê, Sầu riêng, Hồ tiêu** (chụp thực tế tại vườn Đắk Lắk kết hợp nguồn ảnh khuyến nông chuẩn).
  - 5 ảnh nhiễu (ảnh mờ, ảnh đất trống, ảnh đồ vật không phải cây).
- Ghi nhận 3 chỉ số đo lường:
  1. **Độ chính xác nhận diện (Accuracy %)** trên từng loại cây.
  2. **Thời gian phản hồi trung bình (giây)** qua mạng 4G/Wi-Fi.
  3. **Tỷ lệ từ chối đúng ảnh nhiễu (%)**.

### 5.3. Thử nghiệm Người dùng
- Mời 5–10 người (nông dân/người thân tại Đắk Lắk và sinh viên) dùng thử trực tiếp trên điện thoại, đánh giá thang 1–5 về: độ dễ hiểu giao diện, tốc độ, tính hữu ích của giọng đọc và cảnh báo thời tiết.

---

## 6. Lộ trình Thực hiện Song song (Từ 08/12/2026 đến 09/01/2027)

| Giai đoạn | Thời gian | Đầu ra chính (Deliverables) |
| :--- | :--- | :--- |
| **Giai đoạn 1: Hồ sơ Vòng 1 & Khung Prototype** | 08/12 – 15/12/2026 | - Hoàn thiện **Thuyết minh ý tưởng (≤ 5 trang)** theo mẫu của trường.<br>- Dựng sẵn giao diện chính của Web App để chụp ảnh màn hình thật đưa vào hồ sơ.<br>- **Nộp hồ sơ Vòng 1 trước 17:00 ngày 16/12/2026** (link online + bản nộp Phòng 209). |
| **Giai đoạn 2: Phát triển Bản mẫu Hoàn chỉnh** | 17/12 – 28/12/2026 | - Hoàn thiện đủ 4 mô-đun (Khám cây AI + Giọng nói, Thời tiết 8 huyện Đắk Lắk, Tính liều lượng, Nhật ký & Cẩm nang 18 bệnh).<br>- Deploy bản chạy thật lên Vercel (HTTPS). |
| **Giai đoạn 3: Thử nghiệm, Báo cáo & Video** | 29/12/2026 – 02/01/2027 | - Chạy test 35–50 ảnh, khảo sát người dùng, viết **Báo cáo thử nghiệm**.<br>- Quay và dựng **Video giới thiệu ≤ 3 phút**.<br>- **Nộp sản phẩm Vòng 2 trước 03/01/2027**. |
| **Giai đoạn 4: Chuẩn bị Chung kết** | 04/01 – 09/01/2027 | - Hoàn thiện slide thuyết trình, luyện demo trực tiếp trên điện thoại + Demo Mode dự phòng.<br>- Thi Chung kết ngày **09/01/2027** tại Hội trường Edison. |
