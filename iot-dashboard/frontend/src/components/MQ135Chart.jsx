import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const MAX_VALUE = 4095;
const COLORS = ["#69db7c", "rgba(255,255,255,0.08)"];

export default function MQ135Chart({ value }) {
  const data = [
    { name: "Gas", value },
    { name: "Safe", value: Math.max(0, MAX_VALUE - value) },
  ];

  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={50}
          outerRadius={70}
          paddingAngle={4}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index]} stroke="none" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "rgba(20,20,30,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
