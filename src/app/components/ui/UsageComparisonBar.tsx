import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { type: "Domestic", usage: 4600 },
  { type: "Industrial", usage: 3800 },
];

export function UsageComparisonBar() {
  return (
    <div className="bg-white rounded-lg shadow p-6 h-80">
      <h3 className="text-lg font-semibold mb-4">
        Industrial vs Domestic Usage
      </h3>

      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="type" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="usage" fill="#dc2626" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
