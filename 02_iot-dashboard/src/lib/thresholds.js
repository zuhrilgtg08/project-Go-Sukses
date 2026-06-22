// =====================================================
// THRESHOLD & STATUS SENSOR
// Nilai mengikuti sketch ESP32:
//   CO2_WASPADA 700  CO2_BAHAYA 2000
//   CO_WASPADA   10  CO_BAHAYA    35
//   TEMP_BAHAYA  35
// Status dipakai untuk pewarnaan kartu di dashboard.
// =====================================================

export const LEVEL = {
  AMAN: "aman",
  WASPADA: "waspada",
  BAHAYA: "bahaya",
};

// Metadata tiap metrik (label, satuan, warna ikon, ambang)
export const METRICS = {
  temp: {
    key: "temp",
    label: "Suhu",
    unit: "°C",
    accent: "#ef5b25", // oranye
    icon: "temp",
    waspada: 30,
    bahaya: 35,
  },
  humidity: {
    key: "humidity",
    label: "Kelembaban",
    unit: "%",
    accent: "#6dcfd6", // teal
    icon: "humidity",
    // kelembaban informatif: nyaman 40–70%
    low: 40,
    high: 70,
  },
  co: {
    key: "co",
    label: "CO",
    unit: "ppm",
    accent: "#b5d33d", // lime
    icon: "co",
    waspada: 10,
    bahaya: 20,
  },
  co2: {
    key: "co2",
    label: "CO₂",
    unit: "ppm",
    accent: "#f5a26b", // oranye lembut
    icon: "co2",
    waspada: 450,
    bahaya: 500,
  },
};

// Tentukan level (aman/waspada/bahaya) dari nilai mentah
export function levelOf(metricKey, value) {
  if (value == null || Number.isNaN(value)) return LEVEL.AMAN;
  const m = METRICS[metricKey];
  if (!m) return LEVEL.AMAN;

  if (metricKey === "humidity") {
    if (value < m.low - 15 || value > m.high + 20) return LEVEL.BAHAYA;
    if (value < m.low || value > m.high) return LEVEL.WASPADA;
    return LEVEL.AMAN;
  }

  if (value >= m.bahaya) return LEVEL.BAHAYA;
  if (value >= m.waspada) return LEVEL.WASPADA;
  return LEVEL.AMAN;
}

export const LEVEL_COLOR = {
  [LEVEL.AMAN]: "#27ae60",
  [LEVEL.WASPADA]: "#e8a200",
  [LEVEL.BAHAYA]: "#e23d3d",
};

export const LEVEL_LABEL = {
  [LEVEL.AMAN]: "Aman",
  [LEVEL.WASPADA]: "Waspada",
  [LEVEL.BAHAYA]: "Bahaya",
};
