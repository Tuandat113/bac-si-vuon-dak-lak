import { describe, it, expect } from "vitest";
import { evaluateWeatherRisk } from "@/lib/weather/risk-engine";
import { DAKLAK_DISTRICTS } from "@/data/daklak-locations";

describe("evaluateWeatherRisk", () => {
  const district = DAKLAK_DISTRICTS[0];

  it("blocks spraying and flags high fungal risk when rain prob >= 60% and humidity >= 80%", () => {
    const report = evaluateWeatherRisk(district, {
      currentTemp: 24,
      currentHumidity: 86,
      next12hRainProb: 75,
      next12hRainMm: 8.5,
      daily: [
        { date: "2026-12-08", tempMax: 27, tempMin: 19, precipSumMm: 12, precipProbMax: 80, humidityMean: 85 },
      ],
    });
    expect(report.canSprayNow).toBe(false);
    expect(report.fungalRisk).toBe("high");
    expect(report.sprayAdvice).toContain("không nên phun");
  });

  it("allows spraying and flags low fungal risk in dry weather", () => {
    const report = evaluateWeatherRisk(district, {
      currentTemp: 28,
      currentHumidity: 62,
      next12hRainProb: 15,
      next12hRainMm: 0,
      daily: [
        { date: "2026-12-08", tempMax: 30, tempMin: 20, precipSumMm: 0, precipProbMax: 15, humidityMean: 62 },
      ],
    });
    expect(report.canSprayNow).toBe(true);
    expect(report.fungalRisk).toBe("low");
  });
});
