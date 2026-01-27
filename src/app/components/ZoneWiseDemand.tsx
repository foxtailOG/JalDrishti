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

import { supabase } from "../../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

/* ================= TYPES ================= */

interface ZoneData {
  zone: string;
  demand: number;
  capacity: number;
}

/* ================= STATE → ZONE MAP ================= */

const STATE_TO_ZONE: Record<string, string> = {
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

  // WEST
  "Maharashtra": "West",
  "Gujarat": "West",
  "Rajasthan": "West",
  "Goa": "West",

  // CENTRAL
  "Madhya Pradesh": "Central",
  "Chhattisgarh": "Central",
};

/* ================= COMPONENT ================= */

export function ZoneWiseDemand() {
  const [data, setData] = useState<ZoneData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZoneData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const zoneTotals: Record<string, number> = {};

      rows.forEach((row) => {
        const state = row.state?.trim();
        const zone = STATE_TO_ZONE[state] ?? "Other";
        const consumption = Number(row.weekly_consumption) || 0;

        zoneTotals[zone] = (zoneTotals[zone] || 0) + consumption;
      });

      // Convert to chart data
      const formatted: ZoneData[] = Object.entries(zoneTotals).map(
        ([zone, demand]) => ({
          zone,
          demand: Math.round(demand),
          capacity: Math.round(demand * 1.15), // 📌 15% buffer capacity (realistic assumption)
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchZoneData();
  }, []);

  /* ================= UI ================= */

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zone-wise Water Demand vs Capacity</CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-gray-500">No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="zone" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="demand" fill="#0891b2" name="Demand" />
              <Bar dataKey="capacity" fill="#e2e8f0" name="Capacity" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
