import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", consumption: 4200, rainfall: 12 },
  { month: "Feb", consumption: 4400, rainfall: 18 },
  { month: "Mar", consumption: 4800, rainfall: 8 },
  { month: "Apr", consumption: 5200, rainfall: 4 },
  { month: "May", consumption: 5600, rainfall: 2 },
  { month: "Jun", consumption: 5100, rainfall: 45 },
];

export function ConsumptionRainfallDualChart() {
  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">
        Consumption vs Rainfall
      </h3>

      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />

          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />

          <Tooltip />

          <Line
            yAxisId="left"
            type="monotone"
            dataKey="consumption"
            stroke="#2563eb"
            strokeWidth={3}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="rainfall"
            stroke="#16a34a"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
