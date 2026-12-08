import type { CropType, DiagnosisResult } from "@/types/agri";

export interface DemoSample {
  id: string;
  crop: CropType;
  label: string;
  userSymptoms: string;
  svgPreview: string;
  result: DiagnosisResult;
}

function makeSvgDataUrl(bg: string, leafColor: string, spotColor: string, title: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
    <rect width="400" height="260" fill="${bg}"/>
    <ellipse cx="200" cy="125" rx="115" ry="62" fill="${leafColor}" transform="rotate(-12 200 125)"/>
    <line x1="95" y1="148" x2="305" y2="102" stroke="#ffffff55" stroke-width="4"/>
    <circle cx="165" cy="112" r="14" fill="${spotColor}" opacity="0.9"/>
    <circle cx="215" cy="138" r="18" fill="${spotColor}" opacity="0.85"/>
    <circle cx="248" cy="105" r="11" fill="${spotColor}" opacity="0.9"/>
    <circle cx="182" cy="146" r="10" fill="${spotColor}" opacity="0.8"/>
    <rect x="20" y="212" width="360" height="32" rx="8" fill="#00000066"/>
    <text x="200" y="233" font-family="sans-serif" font-size="14" fill="#ffffff" text-anchor="middle">${title}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEMO_SAMPLES: Record<CropType, DemoSample> = {
  coffee: {
    id: "demo-coffee-rust",
    crop: "coffee",
    label: "Mẫu Cà phê bị Rỉ sắt (H. Cư M'gar)",
    userSymptoms: "Mặt dưới lá cà phê có nhiều đốm vàng cam như phấn, lá rụng nhiều sau mấy trận mưa.",
    svgPreview: makeSvgDataUrl("#14532d", "#22c55e", "#f97316", "Ảnh mẫu Demo: Lá cà phê đốm vàng cam (Rỉ sắt)"),
    result: {
      isValidImage: true,
      invalidReason: "",
      matchedDiseaseId: "coffee-leaf-rust",
      diseaseName: "Bệnh rỉ sắt cà phê",
      confidence: 92,
      lowConfidenceWarning: false,
      severity: "medium",
      observedSymptoms: [
        "Mặt dưới lá xuất hiện các ổ bào tử màu vàng cam dạng bột phấn đặc trưng",
        "Vết bệnh tập trung dày ở các lá bánh tẻ, bắt đầu xuất hiện hiện tượng vàng rụng",
      ],
      alternativeDiagnosis: "Bệnh đốm mắt cua (nếu vết bệnh có tâm xám viền nâu rõ)",
      organicPlan: [
        "Tỉa cành vượt, cành tăm tạo tán thông thoáng để giảm ẩm độ trong vườn",
        "Phun dung dịch Bordeaux 1% hoặc chế phẩm sinh học gốc đồng hữu cơ định kỳ",
        "Bón bổ sung phân hữu cơ hoai mục + nấm đối kháng Trichoderma quanh tán",
      ],
      chemicalPlan: [
        "Nếu tỷ lệ lá bệnh > 15%, sử dụng luân phiên hoạt chất Hexaconazole hoặc Azoxystrobin + Difenoconazole",
        "Phun ướt đều mặt dưới lá vào sáng sớm hoặc chiều mát",
      ],
      dosagePer16L: 20,
      dosageUnit: "ml",
      preHarvestIntervalDays: 14,
      weatherAdvice: "Kiểm tra mục Thời tiết Đắk Lắk trước khi phun; tránh phun nếu 12 giờ tới có khả năng mưa > 60%.",
      spokenSummary:
        "Cây cà phê của bác có dấu hiệu bị bệnh rỉ sắt mức độ trung bình với độ tin cậy 92 phần trăm. Bác ưu tiên tỉa cành cho thoáng vườn và phun chế phẩm đồng hữu cơ, nếu bệnh nặng mới dùng thuốc đặc trị đúng 20 mi-li-lít cho mỗi bình 16 lít và nhớ cách ly 14 ngày nhé.",
    },
  },
  durian: {
    id: "demo-durian-phytophthora",
    crop: "durian",
    label: "Mẫu Sầu riêng Xì mủ thân (H. Krông Pắk)",
    userSymptoms: "Gốc thân sầu riêng có vết sẫm ướt và chảy nhựa màu nâu đỏ, lá hơi vàng.",
    svgPreview: makeSvgDataUrl("#451a03", "#78350f", "#dc2626", "Ảnh mẫu Demo: Vỏ thân sầu riêng xì mủ Phytophthora"),
    result: {
      isValidImage: true,
      invalidReason: "",
      matchedDiseaseId: "durian-phytophthora",
      diseaseName: "Bệnh xì mủ thối thân, thối trái sầu riêng",
      confidence: 90,
      lowConfidenceWarning: false,
      severity: "high",
      observedSymptoms: [
        "Vỏ thân xuất hiện vết thâm ướt, rỉ nhựa nâu đỏ đặc trưng của nấm Phytophthora",
        "Vùng mô vỏ xung quanh có dấu hiệu mềm và sẫm màu",
      ],
      alternativeDiagnosis: "Tổn thương cơ giới hoặc sâu đục thân làm chảy nhựa",
      organicPlan: [
        "Đào rãnh thoát nước quanh gốc ngay, không tủ rơm hoặc đắp đất sát cổ rễ",
        "Dùng dao sạch cạo bỏ lớp vỏ thối nâu (thu gom đốt hủy), sau đó quét thuốc gốc đồng hữu cơ hoặc Trichoderma đặc",
        "Tưới gốc tăng cường nấm đối kháng Trichoderma kết hợp phân hữu cơ hoai mục",
      ],
      chemicalPlan: [
        "Quét trực tiếp lên vết đã cạo hoặc phun/tưới gốc bằng Metalaxyl-M + Mancozeb hoặc Phosphorous Acid",
        "Xử lý lặp lại sau 7–10 ngày cho đến khi vết bệnh khô mặt hoàn toàn",
      ],
      dosagePer16L: 40,
      dosageUnit: "g",
      preHarvestIntervalDays: 21,
      weatherAdvice: "Bệnh lây rất mạnh khi trời mưa lớn và đọng nước gốc. Cần khơi thông rãnh thoát nước ngay hôm nay.",
      spokenSummary:
        "Cây sầu riêng của bác có dấu hiệu bị bệnh xì mủ Phytophthora mức độ nặng. Bác cần khơi thông rãnh thoát nước ngay, cạo sạch vết vỏ thâm rồi quét thuốc đặc trị, đồng thời tưới nấm đối kháng Trichoderma để bảo vệ bộ rễ nhé.",
    },
  },
  pepper: {
    id: "demo-pepper-quick-wilt",
    crop: "pepper",
    label: "Mẫu Hồ tiêu Chết nhanh (H. Ea H'leo)",
    userSymptoms: "Trụ tiêu đang xanh bỗng héo rũ lá và rụng đốt rất nhanh sau đợt mưa lớn.",
    svgPreview: makeSvgDataUrl("#1e3a1e", "#4d7c0f", "#713f12", "Ảnh mẫu Demo: Trụ hồ tiêu héo xanh & thối gốc"),
    result: {
      isValidImage: true,
      invalidReason: "",
      matchedDiseaseId: "pepper-quick-wilt",
      diseaseName: "Bệnh chết nhanh hồ tiêu",
      confidence: 89,
      lowConfidenceWarning: false,
      severity: "high",
      observedSymptoms: [
        "Lá héo rũ nhanh khi vẫn còn màu xanh, bắt đầu rụng đốt",
        "Cổ rễ sát mặt đất có dấu hiệu thâm đen do nấm Phytophthora capsici",
      ],
      alternativeDiagnosis: "Bệnh chết chậm do tuyến trùng + Fusarium (nếu vàng lá kéo dài nhiều tháng)",
      organicPlan: [
        "Cô lập ngay trụ tiêu bệnh, đào rãnh thoát nước không để nước mưa chảy tràn sang các trụ khỏe",
        "Rắc vôi bột khử trùng quanh gốc bệnh; nếu trụ chết nặng cần nhổ bỏ tiêu hủy",
        "Phòng toàn vườn bằng tưới nấm đối kháng Trichoderma kết hợp phân hữu cơ hoai",
      ],
      chemicalPlan: [
        "Tưới đẫm gốc các trụ chớm bệnh và trụ lân cận bằng hoạt chất Metalaxyl-M + Mancozeb hoặc Fosetyl-Aluminium",
        "Pha đúng 40g cho bình 16 lít, tưới 3–4 lít dung dịch mỗi trụ",
      ],
      dosagePer16L: 40,
      dosageUnit: "g",
      preHarvestIntervalDays: 21,
      weatherAdvice: "Mưa lớn là nguồn lây lan chính của bệnh chết nhanh. Ưu tiên thoát nước và xử lý khoanh vùng ngay.",
      spokenSummary:
        "Trụ hồ tiêu của bác có dấu hiệu bệnh chết nhanh mức độ nặng. Bác cần đào rãnh cô lập nước ngay để không lây sang trụ bên cạnh, rắc vôi và tưới thuốc phòng nấm Phytophthora cho các trụ xung quanh nhé.",
    },
  },
};
