// Backend'deki ScoringModel ile aynı değerler; biri değişirse diğeri de değişmeli.
export const YEAR_POINTS = [
  ["1975 öncesi", 45],
  ["1975–1997", 40],
  ["1998–2006", 22],
  ["2007–2018", 10],
  ["2019 ve sonrası", 5]
];

export const FLOOR_POINTS = [
  ["3 kata kadar", 3],
  ["4–6 kat", 8],
  ["7–10 kat", 14],
  ["11 kat ve üstü", 20]
];

const pointFormat = new Intl.NumberFormat("tr-TR", { signDisplay: "exceptZero" });
const pgaFormat = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPoints = (points) => pointFormat.format(points).replace("-", "−");

export function describeHazard(pga) {
  const level = pga < 0.2 ? "ülke geneline göre düşük" : pga < 0.4 ? "orta düzeyde" : "yüksek";
  return `Beklenen yer ivmesi ${pgaFormat.format(pga)} g, ${level}.`;
}

// Notun gerekçesi; backend göndermediyse boş döner.
export function explainScore({ yearPoints, floorPoints, locationPoints, peakGroundAcceleration, safetyGradePercentage }) {
  const all = [yearPoints, floorPoints, locationPoints, peakGroundAcceleration, safetyGradePercentage];
  if (!all.every(Number.isFinite)) return null;
  return { yearPoints, floorPoints, locationPoints, hazard: describeHazard(peakGroundAcceleration), score: safetyGradePercentage };
}
