import { useWeather } from "../context/WeatherContext";
import {
  iconUrl,
  formatDate,
  formatTime,
  translateCondition,
} from "../lib/weather";
import Icon from "./Icon";

// Widget ringkas di sidebar: lokasi + cuaca terkini + tanggal + jam realtime.
export default function WeatherWidget() {
  const { data, loading, error, now, tz, city } = useWeather();
  const cur = data?.current;
  const loc = data?.location;

  return (
    <div className="weather-widget">
      <div className="ww-row">
        {cur ? (
          <img
            className="ww-icon"
            src={iconUrl(cur.condition?.icon)}
            alt={cur.condition?.text || "cuaca"}
            width={40}
            height={40}
          />
        ) : (
          <div className="ww-icon ww-icon-ph">
            <Icon name="cloud" size={22} />
          </div>
        )}
        <div className="ww-main">
          <div className="ww-loc">
            <Icon name="pin" size={13} />
            {loc?.name || city}
          </div>
          <div className="ww-cond">
            {error
              ? "Cuaca tak tersedia"
              : cur
              ? `${Math.round(cur.temp_c)}°C · ${translateCondition(cur.condition?.text)}`
              : loading
              ? "Memuat cuaca…"
              : "—"}
          </div>
        </div>
      </div>

      <div className="ww-clock">
        {formatTime(now, tz)}
        {tz === "Asia/Jakarta" && <span className="ww-tz">WIB</span>}
      </div>
      <div className="ww-date">{formatDate(now, tz)}</div>
    </div>
  );
}
