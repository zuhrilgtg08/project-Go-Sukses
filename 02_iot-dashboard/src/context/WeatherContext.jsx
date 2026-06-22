import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { fetchForecast, getCity, setCity as persistCity } from "../lib/weather";

const WeatherContext = createContext(null);

const REFRESH_MS = 10 * 60 * 1000; // refetch cuaca tiap 10 menit

// Satu sumber data cuaca untuk widget sidebar & halaman Pantau Cuaca.
// Jam berdetak tiap 1 detik (now), data cuaca di-refresh berkala.
export function WeatherProvider({ children }) {
  const [city, setCityState] = useState(getCity());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const timerRef = useRef(null);

  const load = useCallback(async (q) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchForecast(q);
      setData(res);
    } catch (e) {
      setError(e.message || "Gagal memuat cuaca");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch saat mount / kota berubah + interval refresh.
  useEffect(() => {
    load(city);
    timerRef.current = setInterval(() => load(city), REFRESH_MS);
    return () => clearInterval(timerRef.current);
  }, [city, load]);

  // Jam realtime (detik).
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const changeCity = useCallback((c) => {
    if (!c) return;
    persistCity(c);
    setCityState(c);
  }, []);

  const value = {
    city,
    data,
    loading,
    error,
    now,
    tz: data?.location?.tz_id || "Asia/Jakarta",
    refresh: () => load(city),
    setCity: changeCity,
  };

  return (
    <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
  );
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error("useWeather harus dipakai di dalam WeatherProvider");
  return ctx;
}
