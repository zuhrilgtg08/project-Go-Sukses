import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { useMqtt } from "../context/MqttContext";
import { METRICS, levelOf, LEVEL_COLOR, LEVEL_LABEL } from "../lib/thresholds";
import { PageHead, ConnBadge } from "../components/Ui";
import Icon from "../components/Icon";

const fmt = (v, d = 1) => (v == null || Number.isNaN(v) ? "—" : v.toFixed(d));

function stat(history, key, fn) {
  const xs = history.map((h) => h[key]).filter((v) => v != null);
  if (!xs.length) return null;
  return fn(xs);
}

export default function MonitoringPage() {
  const { values, history, connected } = useMqtt();
  const keys = ["temp", "humidity", "co", "co2"];

  return (
    <>
      <PageHead
        title="Monitoring Sensor"
        subtitle="Detail pembacaan tiap sensor beserta riwayat singkat"
      >
        <ConnBadge connected={connected} />
      </PageHead>

      <div className="grid-2">
        {keys.map((key) => {
          const meta = METRICS[key];
          const val = values[key];
          const lvl = levelOf(key, val);
          const d = key === "co2" || key === "co" ? 0 : 1;
          const min = stat(history, key, (xs) => Math.min(...xs));
          const max = stat(history, key, (xs) => Math.max(...xs));
          const avg = stat(
            history,
            key,
            (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
          );

          return (
            <div className="card" key={key}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 14,
                }}
              >
                <div
                  className="kpi-badge"
                  style={{ background: meta.accent, width: 52, height: 52 }}
                >
                  <Icon name={meta.icon} size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {meta.label}
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>
                    Ambang batas sensor
                  </div>
                </div>
                <span
                  className="pill"
                  style={{
                    background: LEVEL_COLOR[lvl] + "1f",
                    color: LEVEL_COLOR[lvl],
                  }}
                >
                  <span className="dot" />
                  {LEVEL_LABEL[lvl]}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 40, fontWeight: 800 }}>
                  {fmt(val, d)}
                </span>
                <span style={{ color: "var(--ink-soft)", fontWeight: 600 }}>
                  {meta.unit}
                </span>
              </div>

              <ResponsiveContainer width="100%" height={90}>
                <AreaChart data={history} margin={{ top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id={"g-" + key} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={meta.accent} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={meta.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis hide domain={["dataMin", "dataMax"]} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #eceef1",
                      fontSize: 12,
                    }}
                    formatter={(v) => [`${Number(v).toFixed(d)} ${meta.unit}`, meta.label]}
                  />
                  <Area
                    type="monotone"
                    dataKey={key}
                    stroke={meta.accent}
                    strokeWidth={2}
                    fill={"url(#g-" + key + ")"}
                    isAnimationActive={false}
                    connectNulls
                  />
                </AreaChart>
              </ResponsiveContainer>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 10,
                  fontSize: 13,
                  color: "var(--ink-soft)",
                }}
              >
                <span>Min: <b>{fmt(min, d)}</b></span>
                <span>Rata²: <b>{fmt(avg, d)}</b></span>
                <span>Max: <b>{fmt(max, d)}</b></span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
