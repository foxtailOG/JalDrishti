import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { season: "Summer", demand: 6200 },
  { season: "Monsoon", demand: 4800 },
  { season: "Winter", demand: 4200 },
];

export function SeasonalDemandBar() {
  return (
    <div className="bg-white rounded-lg shadow p-6 h-80">
      <h3 className="text-lg font-semibold mb-4">
        Seasonal Water Demand
      </h3>

      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="season" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="demand" fill="#f59e0b" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
