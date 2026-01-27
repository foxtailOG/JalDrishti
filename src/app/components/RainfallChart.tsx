import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card } from "../components/ui/card";
import { Cloud } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface RainfallChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

interface ChartRow {
  day: string;
  rainfall: number;
  reservoir: number;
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

export function RainfallChart({ timeRange, area }: RainfallChartProps) {
  const [data, setData] = useState<ChartRow[]>([]);
  const [loading, setLoading] = useState(true);

  const days =
    timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  useEffect(() => {
    const fetchRainfallData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select(
          "week, state, weekly_rainfall, reservoir_level"
        )
        .order("week", { ascending: true });

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      // 1️⃣ Filter by area
      const filtered = rows.filter(
        (r) => STATE_TO_AREA[r.state] === area
      );

      // 2️⃣ Aggregate by week
      const weeklyTotals: Record<
        string,
        { rainfall: number; reservoir: number }
      > = {};

      filtered.forEach((row) => {
        const week = row.week;
        const rainfall = Number(row.weekly_rainfall) || 0;
        const reservoir = Number(row.reservoir_level) || 0;

        if (!weeklyTotals[week]) {
          weeklyTotals[week] = { rainfall: 0, reservoir: 0 };
        }

        weeklyTotals[week].rainfall += rainfall;
        weeklyTotals[week].reservoir += reservoir;
      });

      // 3️⃣ Convert to sorted array
      const sortedWeeks = Object.entries(weeklyTotals)
        .sort(
          ([a], [b]) =>
            new Date(a).getTime() - new Date(b).getTime()
        )
        .slice(-days);

      const chartData: ChartRow[] = sortedWeeks.map(
        ([week, values]) => ({
          day: new Date(week).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          }),
          rainfall: Math.round(values.rainfall),
          reservoir: Math.round(values.reservoir),
        })
      );

      setData(chartData);
      setLoading(false);
    };

    fetchRainfallData();
  }, [area, days]);

  const totalRainfall = data.reduce(
    (sum, item) => sum + item.rainfall,
    0
  );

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
            Rainfall & Reservoir Levels
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} · Last {days} days
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg">
          <Cloud className="w-4 h-4" />
          <span className="text-sm font-medium">
            {totalRainfall} mm total
          </span>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500">
          Loading rainfall data...
        </p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">
          No rainfall data available
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis
              label={{
                value: "mm / % level",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip />
            <Legend />

            <Bar
              dataKey="rainfall"
              fill="#3b82f6"
              radius={[6, 6, 0, 0]}
              name="Rainfall (mm)"
            />
            <Bar
              dataKey="reservoir"
              fill="#14b8a6"
              radius={[6, 6, 0, 0]}
              name="Reservoir Level"
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
