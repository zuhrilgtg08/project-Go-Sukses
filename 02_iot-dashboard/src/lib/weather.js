// =====================================================
// WEATHERAPI.COM — CUACA REALTIME
// Dokumentasi: https://www.weatherapi.com/docs/
// Endpoint dipakai: forecast.json (sudah memuat current +
// ramalan harian + jam-an + kualitas udara + alert).
//
// API key bisa di-override lewat localStorage "weather_api_key"
// dan kota default lewat "weather_city" tanpa rebuild.
// =====================================================

const DEFAULT_API_KEY = "367753bc858e4aee9d1142327262006";
export const DEFAULT_CITY = "Surabaya";
const BASE = "https://api.weatherapi.com/v1";

export function getApiKey() {
  return localStorage.getItem("weather_api_key") || DEFAULT_API_KEY;
}

export function getCity() {
  return localStorage.getItem("weather_city") || DEFAULT_CITY;
}

export function setCity(city) {
  if (city) localStorage.setItem("weather_city", city);
  else localStorage.removeItem("weather_city");
}

// Ambil cuaca terkini + ramalan. days max 3 untuk plan gratis.
export async function fetchForecast(city = getCity(), days = 3) {
  const url =
    `${BASE}/forecast.json?key=${getApiKey()}` +
    `&q=${encodeURIComponent(city)}&days=${days}` +
    `&aqi=yes&alerts=yes&lang=id`;

  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data?.error?.message || `Gagal memuat cuaca (${res.status})`);
  }
  return data;
}

// Pencarian kota (autocomplete) untuk ganti lokasi di halaman cuaca.
export async function searchCity(term) {
  if (!term || term.trim().length < 2) return [];
  const url = `${BASE}/search.json?key=${getApiKey()}&q=${encodeURIComponent(term)}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  return res.json();
}

// WeatherAPI memberi URL ikon tanpa skema → tambahkan https.
export function iconUrl(icon) {
  if (!icon) return "";
  return icon.startsWith("//") ? "https:" + icon : icon;
}

// WeatherAPI tidak menerjemahkan condition.text ke Indonesia,
// jadi kita petakan teks bakunya sendiri (fallback: teks asli).
const CONDITION_ID = {
  Sunny: "Cerah",
  Clear: "Cerah",
  "Partly cloudy": "Berawan sebagian",
  "Partly Cloudy": "Berawan sebagian",
  Cloudy: "Berawan",
  Overcast: "Mendung",
  Mist: "Berkabut tipis",
  Fog: "Berkabut",
  "Freezing fog": "Kabut beku",
  "Patchy rain nearby": "Hujan lokal di sekitar",
  "Patchy rain possible": "Kemungkinan hujan lokal",
  "Patchy light drizzle": "Gerimis ringan setempat",
  "Light drizzle": "Gerimis ringan",
  "Patchy light rain": "Hujan ringan setempat",
  "Light rain": "Hujan ringan",
  "Light rain shower": "Hujan ringan singkat",
  "Moderate rain at times": "Kadang hujan sedang",
  "Moderate rain": "Hujan sedang",
  "Moderate or heavy rain shower": "Hujan sedang/lebat singkat",
  "Heavy rain at times": "Kadang hujan lebat",
  "Heavy rain": "Hujan lebat",
  "Torrential rain shower": "Hujan deras",
  "Patchy light rain with thunder": "Hujan ringan disertai petir",
  "Moderate or heavy rain with thunder": "Hujan disertai petir",
  "Thundery outbreaks possible": "Kemungkinan badai petir",
  "Patchy rain possible with thunder": "Kemungkinan hujan & petir",
  Drizzle: "Gerimis",
};

export function translateCondition(text) {
  if (!text) return "";
  return CONDITION_ID[text] || text;
}

// ---- Format tanggal & jam (zona waktu lokasi, default WIB) ----
const TZ = "Asia/Jakarta";

export function formatDate(date = new Date(), tz = TZ) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: tz,
  }).format(date);
}

export function formatTime(date = new Date(), tz = TZ, withSeconds = true) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: false,
    timeZone: tz,
  }).format(date);
}

// Label kualitas udara dari index US EPA (1-6) milik WeatherAPI.
export const AQI_US = {
  1: { label: "Baik", color: "#27ae60" },
  2: { label: "Sedang", color: "#b5d33d" },
  3: { label: "Tidak Sehat (Sensitif)", color: "#e8a200" },
  4: { label: "Tidak Sehat", color: "#ef5b25" },
  5: { label: "Sangat Tidak Sehat", color: "#e23d3d" },
  6: { label: "Berbahaya", color: "#7e22ce" },
};
