import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useWeather } from "../context/WeatherContext";
import {
  iconUrl,
  formatTime,
  AQI_US,
  searchCity,
  translateCondition,
} from "../lib/weather";
import { PageHead } from "../components/Ui";
import Icon from "../components/Icon";

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function dayName(dateStr) {
  // dateStr "2026-06-20" → "Sen, 20 Jun"
  const d = new Date(dateStr + "T00:00:00");
  const tgl = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(d);
  return `${HARI[d.getDay()]}, ${tgl}`;
}

// Kartu metrik kecil
function Metric({ icon, label, value }) {
  return (
    <div className="wx-metric">
      <div className="wx-metric-ic">
        <Icon name={icon} size={18} />
      </div>
      <div>
        <div className="wx-metric-val">{value}</div>
        <div className="wx-metric-lab">{label}</div>
      </div>
    </div>
  );
}

export default function WeatherPage() {
  const { data, loading, error, now, tz, city, setCity, refresh } = useWeather();
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);

  const cur = data?.current;
  const loc = data?.location;
  const forecast = data?.forecast?.forecastday || [];
  const alerts = data?.alerts?.alert || [];
  const aqiIndex = cur?.air_quality?.["us-epa-index"];
  const aqi = AQI_US[aqiIndex];

  // Data jam-an untuk grafik (hari ini, mulai dari jam berjalan).
  const hours =
    forecast[0]?.hour?.map((h) => ({
      time: h.time.split(" ")[1],
      temp: Math.round(h.temp_c),
      rain: h.chance_of_rain,
    })) || [];

  const onSearch = async (e) => {
    const v = e.target.value;
    setTerm(v);
    if (v.trim().length < 2) return setResults([]);
    try {
      setResults(await searchCity(v));
    } catch {
      setResults([]);
    }
  };

  const pick = (name) => {
    setCity(name);
    setTerm("");
    setResults([]);
  };

  return (
    <>
      <PageHead
        title="Pantau Cuaca"
        subtitle="Cuaca terkini, ramalan, dan kualitas udara dari WeatherAPI"
      >
        <div className="wx-search">
          <Icon name="pin" size={16} />
          <input
            className="input"
            placeholder="Cari kota…"
            value={term}
            onChange={onSearch}
          />
          {results.length > 0 && (
            <div className="wx-search-list">
              {results.map((r) => (
                <button
                  key={r.id}
                  className="wx-search-item"
                  onClick={() => pick(r.name)}
                >
                  {r.name}, {r.region || r.country}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="btn" onClick={refresh} title="Muat ulang">
          <Icon name="refresh" size={17} /> Perbarui
        </button>
      </PageHead>

      {error && (
        <div className="banner bahaya">
          <Icon name="alert" size={22} />
          <span>Gagal memuat data cuaca: {error}</span>
        </div>
      )}

      {alerts.length > 0 && (
        <div className="banner waspada">
          <Icon name="alert" size={22} />
          <span>
            <b>{alerts[0].headline || "Peringatan cuaca"}</b>
            {alerts[0].event ? ` — ${alerts[0].event}` : ""}
          </span>
        </div>
      )}

      {!data && loading && (
        <div className="card" style={{ textAlign: "center", color: "var(--muted)" }}>
          Memuat data cuaca…
        </div>
      )}

      {cur && loc && (
        <>
          {/* Hero cuaca terkini */}
          <div className="card wx-hero">
            <div className="wx-hero-main">
              <img
                src={iconUrl(cur.condition?.icon)}
                alt={cur.condition?.text}
                width={84}
                height={84}
              />
              <div>
                <div className="wx-temp">{Math.round(cur.temp_c)}°C</div>
                <div className="wx-cond">{translateCondition(cur.condition?.text)}</div>
              </div>
            </div>
            <div className="wx-hero-side">
              <div className="wx-loc">
                <Icon name="pin" size={16} />
                {loc.name}
                {loc.region ? `, ${loc.region}` : ""} · {loc.country}
              </div>
              <div className="wx-clock-lg">
                {formatTime(now, tz)}
                {tz === "Asia/Jakarta" && <span className="ww-tz">WIB</span>}
              </div>
              <div className="wx-feels">
                Terasa seperti <b>{Math.round(cur.feelslike_c)}°C</b>
              </div>
              <div className="wx-updated">
                Diperbarui: {cur.last_updated?.split(" ")[1] || "—"}
              </div>
            </div>
          </div>

          {/* Detail metrik */}
          <div className="wx-metrics">
            <Metric icon="humidity" label="Kelembaban" value={`${cur.humidity}%`} />
            <Metric icon="wind" label="Angin" value={`${cur.wind_kph} km/j ${cur.wind_dir}`} />
            <Metric icon="gauge" label="Tekanan" value={`${cur.pressure_mb} mb`} />
            <Metric icon="eye" label="Jarak Pandang" value={`${cur.vis_km} km`} />
            <Metric icon="sun" label="Indeks UV" value={cur.uv} />
            <Metric icon="umbrella" label="Curah Hujan" value={`${cur.precip_mm} mm`} />
            <Metric icon="cloud" label="Tutupan Awan" value={`${cur.cloud}%`} />
            {aqi && (
              <Metric
                icon="co2"
                label="Kualitas Udara"
                value={<span style={{ color: aqi.color }}>{aqi.label}</span>}
              />
            )}
          </div>

          <div className="grid-2">
            {/* Grafik suhu jam-an */}
            <div className="card">
              <h3 className="card-title">Suhu Per Jam (Hari Ini)</h3>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={hours} margin={{ left: -16, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="wxg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef5b25" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#ef5b25" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f3" vertical={false} />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: "#93a1ad" }}
                    tickLine={false}
                    axisLine={false}
                    interval={2}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#93a1ad" }}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    unit="°"
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #eceef1", fontSize: 13 }}
                    formatter={(v, n) =>
                      n === "temp" ? [`${v}°C`, "Suhu"] : [`${v}%`, "Peluang hujan"]
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    stroke="#ef5b25"
                    strokeWidth={2.5}
                    fill="url(#wxg)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Ramalan 3 hari */}
            <div className="card">
              <h3 className="card-title">Ramalan {forecast.length} Hari</h3>
              <div className="wx-forecast">
                {forecast.map((f) => (
                  <div className="wx-fc-row" key={f.date}>
                    <span className="wx-fc-day">{dayName(f.date)}</span>
                    <img
                      src={iconUrl(f.day.condition?.icon)}
                      alt={f.day.condition?.text}
                      width={38}
                      height={38}
                    />
                    <span className="wx-fc-cond">{translateCondition(f.day.condition?.text)}</span>
                    <span className="wx-fc-rain">
                      <Icon name="umbrella" size={13} /> {f.day.daily_chance_of_rain}%
                    </span>
                    <span className="wx-fc-temp">
                      <b>{Math.round(f.day.maxtemp_c)}°</b>
                      <span className="wx-fc-min">{Math.round(f.day.mintemp_c)}°</span>
                    </span>
                  </div>
                ))}
              </div>
              {forecast[0]?.astro && (
                <div className="wx-astro">
                  <span><Icon name="sunrise" size={15} /> Terbit {forecast[0].astro.sunrise}</span>
                  <span><Icon name="sun" size={15} /> Terbenam {forecast[0].astro.sunset}</span>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
