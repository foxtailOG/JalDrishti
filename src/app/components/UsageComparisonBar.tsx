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

interface ComparisonRow {
  category: string;
  current: number;
  previous: number;
}

/* ================= COMPONENT ================= */

export function UsageComparisonBar() {
  const [data, setData] = useState<ComparisonRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComparisonData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select(
          `
          week,
          weekly_consumption,
          industrial_index,
          urbanization_level,
          season
        `
        )
        .order("week", { ascending: true });

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      if (!rows || rows.length < 8) {
        setData([]);
        setLoading(false);
        return;
      }

      // Split periods
      const previousPeriod = rows.slice(-8, -4);
      const currentPeriod = rows.slice(-4);

      const calculateTotals = (period: typeof rows) => {
        let residential = 0;
        let industrial = 0;
        let agricultural = 0;
        let commercial = 0;

        period.forEach((row) => {
          const consumption = Number(row.weekly_consumption) || 0;
          const industrialIndex = Number(row.industrial_index) || 0;
          const urbanLevel = Number(row.urbanization_level) || 0;
          const season = row.season?.toLowerCase();

          const ind = consumption * (industrialIndex / 100);
          const res = consumption * (urbanLevel / 100);
          const agri =
            season === "summer" || season === "monsoon"
              ? consumption * 0.35
              : consumption * 0.2;

          const used = ind + res + agri;

          industrial += ind;
          residential += res;
          agricultural += agri;
          commercial += Math.max(consumption - used, 0);
        });

        return {
          Residential: Math.round(residential),
          Industrial: Math.round(industrial),
          Agricultural: Math.round(agricultural),
          Commercial: Math.round(commercial),
        };
      };

      const prevTotals = calculateTotals(previousPeriod);
      const currTotals = calculateTotals(currentPeriod);

      const formatted: ComparisonRow[] = [
        {
          category: "Residential",
          previous: prevTotals.Residential,
          current: currTotals.Residential,
        },
        {
          category: "Commercial",
          previous: prevTotals.Commercial,
          current: currTotals.Commercial,
        },
        {
          category: "Industrial",
          previous: prevTotals.Industrial,
          current: currTotals.Industrial,
        },
        {
          category: "Agricultural",
          previous: prevTotals.Agricultural,
          current: currTotals.Agricultural,
        },
      ];

      setData(formatted);
      setLoading(false);
    };

    fetchComparisonData();
  }, []);

  /* ================= UI ================= */

  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage Comparison (Current vs Previous Period)</CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-gray-500">
            Not enough data for comparison
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="current"
                fill="#0891b2"
                name="Current Period"
              />
              <Bar
                dataKey="previous"
                fill="#06b6d4"
                name="Previous Period"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
