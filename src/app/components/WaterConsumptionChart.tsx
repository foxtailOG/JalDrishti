import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card } from "../components/ui/card";
import { TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface WaterConsumptionChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

interface ChartRow {
  day: string;
  consumption: number;
  forecast: number;
}

/* ================= STATE → AREA MAP ================= */

const STATE_TO_AREA: Record<string, AreaType> = {
  "Maharashtra": "west",
  "Gujarat": "west",
  "Rajasthan": "west",
  "Goa": "west",

  "Uttar Pradesh": "north",
  "Delhi": "north",
  "Punjab": "north",
  "Haryana": "north",
  "Uttarakhand": "north",
  "Himachal Pradesh": "north",

  "Andhra Pradesh": "south",
  "Telangana": "south",
  "Karnataka": "south",
  "Tamil Nadu": "south",
  "Kerala": "south",

  "West Bengal": "east",
  "Odisha": "east",
  "Bihar": "east",
  "Jharkhand": "east",
  "Assam": "east",

  "Madhya Pradesh": "central",
  "Chhattisgarh": "central",
};

/* ================= COMPONENT ================= */

export function WaterConsumptionChart({
  timeRange,
  area,
}: WaterConsumptionChartProps) {
  const [data, setData] = useState<ChartRow[]>([]);
  const [loading, setLoading] = useState(true);

  const days =
    timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, state, weekly_consumption")
        .order("week", { ascending: true });

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      // 1️⃣ Filter rows by selected area
      const filtered = rows.filter(
        (r) => STATE_TO_AREA[r.state] === area
      );

      // 2️⃣ Aggregate by week
      const weeklyTotals: Record<string, number> = {};

      filtered.forEach((row) => {
        const week = row.week;
        const consumption = Number(row.weekly_consumption) || 0;
        weeklyTotals[week] = (weeklyTotals[week] || 0) + consumption;
      });

      // 3️⃣ Convert to sorted array
      const sortedWeeks = Object.entries(weeklyTotals)
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
        .slice(-days);

      // 4️⃣ Build chart rows + forecast (moving average)
      const chartData: ChartRow[] = sortedWeeks.map(
        ([week, value], index, arr) => {
          const prev =
            arr[index - 1]?.[1] ??
            value;

          return {
            day: new Date(week).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
            }),
            consumption: Math.round(value),
            forecast: Math.round((value + prev) / 2),
          };
        }
      );

      setData(chartData);
      setLoading(false);
    };

    fetchData();
  }, [area, days]);

  const areaLabels: Record<AreaType, string> = {
    central: "Central Zone",
    north: "North Zone",
    south: "South Zone",
    east: "East Zone",
    west: "West Zone",
  };

  /* ================= UI ================= */

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-lg text-gray-900">
            Water Consumption Trend
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} · Last {days} days (ML)
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-lg">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-medium">
            Data-driven forecast
          </span>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500">
          Loading consumption data...
        </p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">
          No data available for selected area
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="consumption"
              stroke="#0891b2"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Actual Consumption"
            />

            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#06b6d4"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
              name="Forecasted"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
