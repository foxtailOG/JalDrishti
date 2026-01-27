import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: "Central", value: 32 },
  { name: "North", value: 22 },
  { name: "South", value: 20 },
  { name: "East", value: 14 },
  { name: "West", value: 12 },
];

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];

export function UsageDistributionPie() {
  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">
        Usage Distribution by Area (%)
      </h3>

      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={110}
            label
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
