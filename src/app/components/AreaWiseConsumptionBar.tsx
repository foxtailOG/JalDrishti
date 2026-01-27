import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface AreaData {
  area: string;
  consumption: number;
  target: number;
}

/* ================= STATE → AREA MAP ================= */

const STATE_TO_AREA: Record<string, string> = {
  Maharashtra: "West",
  Gujarat: "West",
  Rajasthan: "West",

  UttarPradesh: "North",
  Delhi: "North",
  Punjab: "North",
  Haryana: "North",

  Karnataka: "South",
  TamilNadu: "South",
  Kerala: "South",
  Telangana: "South",
  AndhraPradesh: "South",

  WestBengal: "East",
  Odisha: "East",
  Bihar: "East",

  MadhyaPradesh: "Central",
  Chhattisgarh: "Central",
};

/* ================= COMPONENT ================= */

export function AreaWiseConsumptionBar() {
  const [data, setData] = useState<AreaData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAreaConsumption = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error || !rows) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      /* ================= AGGREGATE ================= */

      const areaTotals: Record<string, number> = {};

      rows.forEach((row) => {
        const area = STATE_TO_AREA[row.state] ?? "Other";
        const consumption = Number(row.weekly_consumption) || 0;

        areaTotals[area] = (areaTotals[area] || 0) + consumption;
      });

      const formatted: AreaData[] = Object.entries(areaTotals).map(
        ([area, consumption]) => ({
          area,
          consumption: Math.round(consumption),
          // Target capacity = +15% realistic buffer
          target: Math.round(consumption * 1.15),
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchAreaConsumption();
  }, []);

  /* ================= UI ================= */

  return (
    <Card>
      <CardHeader>
        <CardTitle>Area-wise Water Consumption</CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-gray-500">No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="area" />
              <YAxis />
              <Tooltip />

              <Bar
                dataKey="consumption"
                fill="#0891b2"
                name="Current Consumption (ML)"
              />
              <Bar
                dataKey="target"
                fill="#e2e8f0"
                name="Target Capacity (ML)"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
