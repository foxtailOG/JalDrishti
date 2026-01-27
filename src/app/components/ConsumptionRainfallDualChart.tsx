import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface ChartData {
  month: string;
  consumption: number;
  rainfall: number;
}

/* ================= COMPONENT ================= */

export function ConsumptionRainfallDualChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, weekly_consumption, weekly_rainfall");

      if (error || !rows) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      /* ================= AGGREGATE BY MONTH ================= */

      const monthMap: Record<string, { consumption: number; rainfall: number }> =
        {};

      rows.forEach((row) => {
        // week assumed like: 2025-W12 OR date string
        const month = new Date(row.week).toLocaleString("default", {
          month: "short",
        });

        if (!monthMap[month]) {
          monthMap[month] = { consumption: 0, rainfall: 0 };
        }

        monthMap[month].consumption += Number(row.weekly_consumption) || 0;
        monthMap[month].rainfall += Number(row.weekly_rainfall) || 0;
      });

      const formatted: ChartData[] = Object.entries(monthMap).map(
        ([month, values]) => ({
          month,
          consumption: Math.round(values.consumption),
          rainfall: Math.round(values.rainfall),
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchData();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">
        Consumption vs Rainfall (Monthly)
      </h3>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            {/* Left Axis – Consumption */}
            <YAxis
              yAxisId="left"
              tick={{ fill: "#374151" }}
              label={{
                value: "Consumption (ML)",
                angle: -90,
                position: "insideLeft",
              }}
            />

            {/* Right Axis – Rainfall */}
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: "#374151" }}
              label={{
                value: "Rainfall (mm)",
                angle: 90,
                position: "insideRight",
              }}
            />

            <Tooltip />

            <Line
              yAxisId="left"
              type="monotone"
              dataKey="consumption"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Water Consumption"
            />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="rainfall"
              stroke="#16a34a"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Rainfall"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
