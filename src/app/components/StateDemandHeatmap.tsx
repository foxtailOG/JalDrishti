import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface StateDemand {
  state: string;
  demand: number;
}

/* ================= COLOR LOGIC ================= */

function getHeatColor(value: number, max: number) {
  const ratio = value / max;

  if (ratio >= 0.8) return "bg-red-600";
  if (ratio >= 0.6) return "bg-orange-500";
  if (ratio >= 0.4) return "bg-yellow-400";
  return "bg-green-500";
}

/* ================= COMPONENT ================= */

export function StateDemandHeatmap() {
  const [data, setData] = useState<StateDemand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStateDemand = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const stateTotals: Record<string, number> = {};

      rows.forEach((row) => {
        const state = row.state?.trim();
        const consumption = Number(row.weekly_consumption) || 0;

        if (!state) return;
        stateTotals[state] = (stateTotals[state] || 0) + consumption;
      });

      const formatted: StateDemand[] = Object.entries(stateTotals)
        .map(([state, demand]) => ({
          state,
          demand: Math.round(demand),
        }))
        .sort((a, b) => b.demand - a.demand);

      setData(formatted);
      setLoading(false);
    };

    fetchStateDemand();
  }, []);

  const maxDemand = Math.max(...data.map((d) => d.demand), 1);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-4">
        Forecasted Water Demand Heatmap (State-wise)
      </h3>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available</p>
      ) : (
        <>
          {/* Heatmap Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.map((item) => (
              <div
                key={item.state}
                className={`${getHeatColor(
                  item.demand,
                  maxDemand
                )} text-white rounded-lg p-4 text-center`}
              >
                <p className="text-sm font-medium">{item.state}</p>
                <p className="text-lg font-bold mt-1">
                  {item.demand.toLocaleString()} ML
                </p>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-green-500 rounded"></span> Low
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-yellow-400 rounded"></span> Medium
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-orange-500 rounded"></span> High
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-red-600 rounded"></span> Very High
            </div>
          </div>
        </>
      )}
    </div>
  );
}
