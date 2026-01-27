import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

/* ================= TYPES ================= */

interface StateRow {
  state: string;
  demand: number;
  capacity: number;
  utilization: number;
  status: "Normal" | "Medium" | "High" | "Critical";
}

/* ================= HELPERS ================= */

const getStatus = (utilization: number): StateRow["status"] => {
  if (utilization >= 90) return "Critical";
  if (utilization >= 80) return "High";
  if (utilization >= 65) return "Medium";
  return "Normal";
};

/* ================= COMPONENT ================= */

export function StateWiseDemandTable() {
  const [data, setData] = useState<StateRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStateData = async () => {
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

      const formatted: StateRow[] = Object.entries(stateTotals)
        .map(([state, demand]) => {
          const capacity = Math.round(demand * 1.15); // 15% buffer
          const utilization = Math.round((demand / capacity) * 100);

          return {
            state,
            demand: Math.round(demand),
            capacity,
            utilization,
            status: getStatus(utilization),
          };
        })
        .sort((a, b) => b.demand - a.demand);

      setData(formatted);
      setLoading(false);
    };

    fetchStateData();
  }, []);

  /* ================= UI ================= */

  return (
    <Card>
      <CardHeader>
        <CardTitle>State-wise Water Demand</CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-gray-500">No data available</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">State</th>
                  <th className="text-right p-2">Demand (ML)</th>
                  <th className="text-right p-2">Capacity (ML)</th>
                  <th className="text-right p-2">Utilization</th>
                  <th className="text-center p-2">Status</th>
                </tr>
              </thead>

              <tbody>
                {data.map((row) => (
                  <tr
                    key={row.state}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-2 font-medium">{row.state}</td>

                    <td className="p-2 text-right">
                      {row.demand.toLocaleString()}
                    </td>

                    <td className="p-2 text-right">
                      {row.capacity.toLocaleString()}
                    </td>

                    <td className="p-2 text-right">
                      {row.utilization}%
                    </td>

                    <td className="p-2 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          row.status === "Critical"
                            ? "bg-red-100 text-red-800"
                            : row.status === "High"
                            ? "bg-orange-100 text-orange-800"
                            : row.status === "Medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
