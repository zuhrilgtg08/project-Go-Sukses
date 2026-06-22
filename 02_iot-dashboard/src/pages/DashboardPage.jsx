import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useMqtt } from "../context/MqttContext";
import { METRICS, levelOf, LEVEL_LABEL, LEVEL_COLOR } from "../lib/thresholds";
import { PageHead, ConnBadge, StatCard, StatusPill } from "../components/Ui";
import Icon from "../components/Icon";

const fmt = (v, d = 1) => (v == null || Number.isNaN(v) ? "—" : v.toFixed(d));

export default function DashboardPage() {
  const { values, history, connected, status, mode } = useMqtt();
  const [metric, setMetric] = useState("temp");
  const m = METRICS[metric];

  const cards = ["temp", "humidity", "co", "co2"].map((key) => {
    const meta = METRICS[key];
    const val = values[key];
    const lvl = levelOf(key, val);
    return { key, meta, val, lvl };
  });

  const snapshot = ["temp", "humidity", "co", "co2"].map((key) => ({
    name: METRICS[key].label.split(" ")[0],
    value: values[key] ?? 0,
    fill: METRICS[key].accent,
  }));

  const exportReport = () => {
    const rows = [["waktu", "suhu", "kelembaban", "co", "co2"]];
    history.forEach((h) =>
      rows.push([h.time, h.temp ?? "", h.humidity ?? "", h.co ?? "", h.co2 ?? ""])
    );
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "laporan-sensor.csv";
    a.click();
  };

  return (
    <>
      <PageHead
        title="Dashboard Monitoring Udara"
        subtitle="Pantau suhu, kelembaban, dan kualitas gas (CO / CO₂) secara real-time"
      >
        <ConnBadge connected={connected} />
        <button className="btn" onClick={exportReport}>
          <Icon name="download" size={17} /> Ekspor CSV
        </button>
      </PageHead>

      {(status === "BAHAYA" || status === "WASPADA") && (
        <div className={"banner " + status.toLowerCase()}>
          <Icon name="alert" size={22} />
          <span>
            Status sistem: <b>{status}</b> — periksa kondisi lingkungan.
            {status === "BAHAYA"
              ? " Ventilasi/kipas sebaiknya diaktifkan."
              : ""}
          </span>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid-kpi">
        {cards.map(({ key, meta, val, lvl }) => (
          <StatCard
            key={key}
            title={meta.label.split(" (")[0]}
            value={fmt(val, key === "co2" || key === "co" ? 0 : 1)}
            unit={meta.unit}
            badgeColor={meta.accent}
            icon={meta.icon}
            foot={LEVEL_LABEL[lvl]}
            footColor={LEVEL_COLOR[lvl]}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              Tren Sensor (Realtime)
            </h3>
            <select
              className="input"
              style={{ width: "auto" }}
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
            >
              {Object.values(METRICS).map((mm) => (
                <option key={mm.key} value={mm.key}>
                  {mm.label}
                </option>
              ))}
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={history} margin={{ left: -16, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={m.accent} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={m.accent} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: "#93a1ad" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#93a1ad" }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #eceef1",
                  fontSize: 13,
                }}
                formatter={(v) => [`${Number(v).toFixed(1)} ${m.unit}`, m.label]}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={m.accent}
                strokeWidth={2.5}
                fill="url(#grad)"
                isAnimationActive={false}
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              Nilai Sensor Terkini
            </h3>
            <StatusPill level={status?.toLowerCase?.() || "aman"} />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={snapshot} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#5b6b7a" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#93a1ad" }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: "#f6f8f9" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #eceef1",
                  fontSize: 13,
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                {snapshot.map((s, i) => (
                  <Cell key={i} fill={s.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 8, fontSize: 13, color: "var(--ink-soft)" }}>
            Mode perangkat: <b>{mode}</b>
          </div>
        </div>
      </div>
    </>
  );
}
