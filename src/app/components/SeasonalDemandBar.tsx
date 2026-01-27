import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface SeasonalData {
  season: string;
  demand: number;
}

/* ================= COMPONENT ================= */

export function SeasonalDemandBar() {
  const [data, setData] = useState<SeasonalData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSeasonalDemand = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("season, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const seasonTotals: Record<string, number> = {};

      rows.forEach((row) => {
        const season = row.season?.trim();
        const consumption = Number(row.weekly_consumption) || 0;

        if (!season) return;

        seasonTotals[season] =
          (seasonTotals[season] || 0) + consumption;
      });

      const formatted: SeasonalData[] = Object.entries(seasonTotals).map(
        ([season, demand]) => ({
          season,
          demand: Math.round(demand),
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchSeasonalDemand();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-lg shadow p-6 h-80">
      <h3 className="text-lg font-semibold mb-4">
        Seasonal Water Demand
      </h3>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="season" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="demand" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
