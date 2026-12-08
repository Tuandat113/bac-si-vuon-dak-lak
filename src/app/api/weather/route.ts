import { NextResponse } from "next/server";
import { DAKLAK_DISTRICTS, getDistrictById } from "@/data/daklak-locations";
import { evaluateWeatherRisk } from "@/lib/weather/risk-engine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const districtId = searchParams.get("district") || "bmt";
  const district = getDistrictById(districtId) || DAKLAK_DISTRICTS[0];

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
      `&current=temperature_2m,relative_humidity_2m` +
      `&hourly=precipitation_probability,precipitation` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,relative_humidity_2m_mean` +
      `&timezone=Asia%2FHo_Chi_Minh&forecast_days=3`;

    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data = await res.json();

    const next12Probs: number[] = (data.hourly?.precipitation_probability ?? []).slice(0, 12);
    const next12Rain: number[] = (data.hourly?.precipitation ?? []).slice(0, 12);

    const next12hRainProb = next12Probs.length ? Math.max(...next12Probs) : 0;
    const next12hRainMm = next12Rain.reduce((sum, v) => sum + (v || 0), 0);

    const daily = (data.daily?.time ?? []).map((date: string, i: number) => ({
      date,
      tempMax: Math.round(data.daily.temperature_2m_max[i] ?? 28),
      tempMin: Math.round(data.daily.temperature_2m_min[i] ?? 19),
      precipSumMm: Number((data.daily.precipitation_sum[i] ?? 0).toFixed(1)),
      precipProbMax: Math.round(data.daily.precipitation_probability_max[i] ?? 0),
      humidityMean: Math.round(
        data.daily.relative_humidity_2m_mean?.[i] ?? data.current?.relative_humidity_2m ?? 75
      ),
    }));

    const report = evaluateWeatherRisk(district, {
      currentTemp: data.current?.temperature_2m ?? 25,
      currentHumidity: data.current?.relative_humidity_2m ?? 75,
      next12hRainProb,
      next12hRainMm,
      daily,
    });

    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json(
      { error: "Không thể lấy dữ liệu thời tiết lúc này. Vui lòng thử lại sau.", detail: String(error) },
      { status: 502 }
    );
  }
}
