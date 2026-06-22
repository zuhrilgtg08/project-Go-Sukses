import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

export default function TempHumChart({ tempData, humData }) {
  const chartData = tempData.map((t, i) => ({
    time: t.time,
    temp: t.value,
    hum: humData[i]?.value ?? null,
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff6b6b" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#ff6b6b" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4dabf7" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#4dabf7" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#888" />
        <YAxis tick={{ fontSize: 10 }} stroke="#888" width={40} />
        <Tooltip
          contentStyle={{
            background: "rgba(20,20,30,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Area
          type="monotone"
          dataKey="temp"
          stroke="#ff6b6b"
          strokeWidth={2}
          fill="url(#tempGrad)"
          dot={false}
          activeDot={{ r: 4, fill: "#ff6b6b" }}
          name="Temp (°C)"
        />
        <Area
          type="monotone"
          dataKey="hum"
          stroke="#4dabf7"
          strokeWidth={2}
          fill="url(#humGrad)"
          dot={false}
          activeDot={{ r: 4, fill: "#4dabf7" }}
          name="Humidity (%)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
