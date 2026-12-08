import type { DailyForecast, District, SeverityLevel, WeatherRiskReport } from "@/types/agri";

export interface RawWeatherMetrics {
  currentTemp: number;
  currentHumidity: number;
  next12hRainProb: number;
  next12hRainMm: number;
  daily: DailyForecast[];
}

export function evaluateWeatherRisk(
  district: District,
  metrics: RawWeatherMetrics
): WeatherRiskReport {
  const canSprayNow = metrics.next12hRainProb < 60 && metrics.next12hRainMm <= 2;

  const sprayAdvice = canSprayNow
    ? `Thời tiết tại ${district.name} 12 giờ tới khá ráo (xác suất mưa ${metrics.next12hRainProb}%), thuận lợi để phun thuốc vào sáng sớm hoặc chiều mát.`
    : `Cảnh báo: ${district.name} có khả năng mưa (${metrics.next12hRainProb}%, ~${metrics.next12hRainMm.toFixed(1)}mm) trong 12 giờ tới, bác không nên phun thuốc lúc này để tránh rửa trôi.`;

  let fungalRisk: SeverityLevel = "low";
  let fungalWarning = "Độ ẩm ổn định, nguy cơ bùng phát nấm bệnh thấp. Duy trì thăm vườn định kỳ.";

  if (metrics.currentHumidity >= 80 && (metrics.next12hRainMm > 2 || metrics.next12hRainProb >= 60)) {
    fungalRisk = "high";
    fungalWarning =
      "Độ ẩm cao kèm mưa tạo điều kiện mạnh cho nấm rỉ sắt (cà phê), Phytophthora xì mủ (sầu riêng) và chết nhanh (hồ tiêu). Cần kiểm tra thoát nước gốc ngay.";
  } else if (metrics.currentHumidity >= 75 || metrics.next12hRainProb >= 40) {
    fungalRisk = "medium";
    fungalWarning =
      "Độ ẩm tương đối cao, cần theo dõi mặt dưới lá và gốc cây để phát hiện sớm dấu hiệu nấm bệnh.";
  }

  return {
    districtId: district.id,
    districtName: district.name,
    currentTemp: Math.round(metrics.currentTemp),
    currentHumidity: Math.round(metrics.currentHumidity),
    next12hRainProb: Math.round(metrics.next12hRainProb),
    next12hRainMm: Number(metrics.next12hRainMm.toFixed(1)),
    canSprayNow,
    sprayAdvice,
    fungalRisk,
    fungalWarning,
    daily: metrics.daily,
  };
}
