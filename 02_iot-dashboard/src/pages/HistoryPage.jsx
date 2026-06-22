import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { fetchHistory } from "../lib/history";
import { METRICS } from "../lib/thresholds";
import { PageHead, StatCard, StatusPill } from "../components/Ui";
import Icon from "../components/Icon";
import { notify } from "../lib/swal";

const LIMITS = [50, 100, 200, 500];

const fmtNum = (v, d = 1) =>
  v == null || Number.isNaN(v) ? "—" : Number(v).toFixed(d);

function fmtTime(date) {
  if (!date) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function clock(date) {
  if (!date) return "";
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [max, setMax] = useState(100);
  const [metric, setMetric] = useState("temp");
  const m = METRICS[metric];

  const load = async (n) => {
    setLoading(true);
    try {
      setRows(await fetchHistory(n));
    } catch (err) {
      notify(
        "error",
        "Gagal memuat riwayat",
        err.message.replace("Firebase: ", "")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(max);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [max]);

  // rows = terbaru→terlama. Untuk grafik dibalik jadi kronologis.
  const chartData = useMemo(
    () =>
      [...rows]
        .reverse()
        .map((r) => ({ t: clock(r.time), value: r[metric] })),
    [rows, metric]
  );

  const summary = useMemo(() => {
    const xs = rows.map((r) => r[metric]).filter((v) => v != null);
    if (!xs.length) return { min: null, max: null, avg: null };
    return {
      min: Math.min(...xs),
      max: Math.max(...xs),
      avg: xs.reduce((a, b) => a + b, 0) / xs.length,
    };
  }, [rows, metric]);

  const dec = metric === "co" || metric === "co2" ? 0 : 1;

  const exportCsv = () => {
    const head = ["waktu", "suhu", "kelembaban", "co", "co2", "status", "mode"];
    const body = rows.map((r) => [
      r.time ? r.time.toISOString() : "",
      r.temp ?? "",
      r.humidity ?? "",
      r.co ?? "",
      r.co2 ?? "",
      r.status,
      r.mode,
    ]);
    const csv = [head, ...body].map((x) => x.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "riwayat-sensor.csv";
    a.click();
  };

  return (
    <>
      <PageHead
        title="Riwayat Sensor"
        subtitle="Data historis suhu, kelembaban, CO & CO₂ tersimpan di Firestore"
      >
        <select
          className="input"
          style={{ width: "auto" }}
          value={max}
          onChange={(e) => setMax(Number(e.target.value))}
        >
          {LIMITS.map((n) => (
            <option key={n} value={n}>
              {n} data terakhir
            </option>
          ))}
        </select>
        <button className="btn" onClick={() => load(max)} disabled={loading}>
          <Icon name="refresh" size={16} /> Muat ulang
        </button>
        <button className="btn" onClick={exportCsv} disabled={!rows.length}>
          <Icon name="download" size={16} /> Ekspor CSV
        </button>
      </PageHead>

      {/* Ringkasan metrik terpilih */}
      <div className="grid-kpi">
        <StatCard
          title="Jumlah Data"
          value={rows.length}
          unit="baris"
          badgeColor="#1f5f5b"
          icon="clock"
        />
        <StatCard
          title={`Min ${m.label.split(" (")[0]}`}
          value={fmtNum(summary.min, dec)}
          unit={m.unit}
          badgeColor={m.accent}
          icon={m.icon}
        />
        <StatCard
          title={`Rata² ${m.label.split(" (")[0]}`}
          value={fmtNum(summary.avg, dec)}
          unit={m.unit}
          badgeColor={m.accent}
          icon={m.icon}
        />
        <StatCard
          title={`Max ${m.label.split(" (")[0]}`}
          value={fmtNum(summary.max, dec)}
          unit={m.unit}
          badgeColor={m.accent}
          icon={m.icon}
        />
      </div>

      {/* Grafik tren historis */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>
            Tren Historis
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
          <AreaChart data={chartData} margin={{ left: -16, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="hgrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={m.accent} stopOpacity={0.35} />
                <stop offset="100%" stopColor={m.accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef1f3" vertical={false} />
            <XAxis
              dataKey="t"
              tick={{ fontSize: 11, fill: "#93a1ad" }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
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
              formatter={(v) => [`${Number(v).toFixed(dec)} ${m.unit}`, m.label]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={m.accent}
              strokeWidth={2.5}
              fill="url(#hgrad)"
              isAnimationActive={false}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel riwayat */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Suhu (°C)</th>
              <th>Kelembaban (%)</th>
              <th>CO (ppm)</th>
              <th>CO₂ (ppm)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)" }}>
                  Memuat data…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: 28 }}>
                  Belum ada data riwayat. Pastikan backend{" "}
                  <code>mqtt-firestore.js</code> berjalan untuk mengisi koleksi{" "}
                  <code>history</code>.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{fmtTime(r.time)}</td>
                  <td>{fmtNum(r.temp, 1)}</td>
                  <td>{fmtNum(r.humidity, 1)}</td>
                  <td>{fmtNum(r.co, 0)}</td>
                  <td>{fmtNum(r.co2, 0)}</td>
                  <td>
                    <StatusPill level={(r.status || "aman").toLowerCase()} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
