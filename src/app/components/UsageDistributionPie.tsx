import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface PieData {
  name: string;
  value: number;
}

/* ================= COLORS ================= */

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];

/* ================= STATE → AREA MAP ================= */

const STATE_TO_AREA: Record<string, string> = {
  // WEST
  "Maharashtra": "West",
  "Gujarat": "West",
  "Rajasthan": "West",
  "Goa": "West",

  // NORTH
  "Uttar Pradesh": "North",
  "Delhi": "North",
  "Punjab": "North",
  "Haryana": "North",
  "Uttarakhand": "North",
  "Himachal Pradesh": "North",

  // SOUTH
  "Andhra Pradesh": "South",
  "Telangana": "South",
  "Karnataka": "South",
  "Tamil Nadu": "South",
  "Kerala": "South",

  // EAST
  "West Bengal": "East",
  "Odisha": "East",
  "Bihar": "East",
  "Jharkhand": "East",
  "Assam": "East",

  // CENTRAL
  "Madhya Pradesh": "Central",
  "Chhattisgarh": "Central",
};

/* ================= COMPONENT ================= */

export function UsageDistributionPie() {
  const [data, setData] = useState<PieData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsageByArea = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const areaTotals: Record<string, number> = {};

      rows.forEach((row) => {
        const stateName = row.state?.trim();
        const area = STATE_TO_AREA[stateName] ?? "Other";
        const consumption = Number(row.weekly_consumption) || 0;

        areaTotals[area] = (areaTotals[area] || 0) + consumption;
      });

      const totalConsumption = Object.values(areaTotals).reduce(
        (sum, val) => sum + val,
        0
      );

      if (totalConsumption === 0) {
        setData([]);
        setLoading(false);
        return;
      }

      const formatted: PieData[] = Object.entries(areaTotals).map(
        ([area, value]) => ({
          name: area,
          value: Math.round((value / totalConsumption) * 100),
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchUsageByArea();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">
        Usage Distribution by Area (%)
      </h3>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={110}
              label={({ name, value }) => `${name}: ${value}%`}
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${v}%`} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
