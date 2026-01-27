import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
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
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface DemandTrendCardProps {
  area: AreaType;
  timeRange: TimeRange;
}

interface TrendRow {
  label: string;
  demand: number;
  forecast: number;
}

/* ================= STATE → AREA MAP ================= */

const STATE_TO_AREA: Record<string, AreaType> = {
  Maharashtra: "west",
  Gujarat: "west",
  Rajasthan: "west",

  UttarPradesh: "north",
  Delhi: "north",
  Punjab: "north",
  Haryana: "north",

  Karnataka: "south",
  TamilNadu: "south",
  Kerala: "south",
  Telangana: "south",
  AndhraPradesh: "south",

  WestBengal: "east",
  Odisha: "east",
  Bihar: "east",

  MadhyaPradesh: "central",
  Chhattisgarh: "central",
};

/* ================= COMPONENT ================= */

export function DemandTrendCard({ area, timeRange }: DemandTrendCardProps) {
  const [data, setData] = useState<TrendRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrendData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, state, weekly_consumption, temperature")
        .order("week", { ascending: true });

      if (error || !rows) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      /* ===== Filter by Area ===== */
      const filtered = rows.filter(
        (r) => STATE_TO_AREA[r.state] === area
      );

      /* ===== Group by Week ===== */
      const grouped: Record<
        string,
        { demand: number; temp: number; count: number }
      > = {};

      filtered.forEach((r) => {
        const week = r.week;

        if (!grouped[week]) {
          grouped[week] = { demand: 0, temp: 0, count: 0 };
        }

        grouped[week].demand += Number(r.weekly_consumption) || 0;
        grouped[week].temp += Number(r.temperature) || 0;
        grouped[week].count += 1;
      });

      /* ===== Convert to Chart Data ===== */
      let chartData: TrendRow[] = Object.entries(grouped).map(
        ([week, v]) => {
          const avgTemp = v.temp / v.count;
          const forecast =
            v.demand * (1 + Math.max(0, avgTemp - 30) * 0.01);

          return {
            label: `W${week}`,
            demand: Math.round(v.demand),
            forecast: Math.round(forecast),
          };
        }
      );

      /* ===== Apply Time Range ===== */
      const limit =
        timeRange === "7D" ? 7 : timeRange === "30D" ? 12 : 20;

      chartData = chartData.slice(-limit);

      setData(chartData);
      setLoading(false);
    };

    fetchTrendData();
  }, [area, timeRange]);

  /* ================= UI ================= */

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Water Demand Trend – {area.toUpperCase()} ({timeRange})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">
            Loading demand trend...
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />

              <Line
                type="monotone"
                dataKey="demand"
                stroke="#0891b2"
                strokeWidth={3}
                name="Actual Demand"
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#06b6d4"
                strokeDasharray="5 5"
                strokeWidth={3}
                name="Forecasted Demand"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
