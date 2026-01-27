import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface Alert {
  state: string;
  demand: number;
  reason: string;
  level: "Critical" | "High";
}

/* ================= COMPONENT ================= */

export function EmergencyAlertCard() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          `
          state,
          weekly_consumption,
          weekly_rainfall,
          reservoir_level,
          drought_risk,
          population
        `
        );

      if (error || !data) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      /* ===== Aggregate by State ===== */

      const stateAgg: Record<
        string,
        {
          demand: number;
          rainfall: number;
          reservoir: number;
          risk: string;
          population: number;
          count: number;
        }
      > = {};

      data.forEach((row) => {
        if (!stateAgg[row.state]) {
          stateAgg[row.state] = {
            demand: 0,
            rainfall: 0,
            reservoir: 0,
            risk: row.drought_risk,
            population: row.population || 0,
            count: 0,
          };
        }

        stateAgg[row.state].demand += Number(row.weekly_consumption) || 0;
        stateAgg[row.state].rainfall += Number(row.weekly_rainfall) || 0;
        stateAgg[row.state].reservoir += Number(row.reservoir_level) || 0;
        stateAgg[row.state].count += 1;
      });

      const maxDemand = Math.max(
        ...Object.values(stateAgg).map((s) => s.demand)
      );

      /* ===== Generate Alerts ===== */

      const generated: Alert[] = [];

      Object.entries(stateAgg).forEach(([state, s]) => {
        const avgRainfall = s.rainfall / s.count;
        const avgReservoir = s.reservoir / s.count;
        const demandRatio = s.demand / maxDemand;

        const reasons: string[] = [];

        if (s.risk === "Critical") reasons.push("Severe drought conditions");
        if (demandRatio > 0.85) reasons.push("Extremely high water demand");
        if (avgRainfall < 20) reasons.push("Very low rainfall");
        if (avgReservoir < 40) reasons.push("Low reservoir levels");
        if (s.population > 50000000)
          reasons.push("High population pressure");

        if (reasons.length >= 2) {
          generated.push({
            state,
            demand: Math.round(s.demand),
            level: reasons.length >= 3 ? "Critical" : "High",
            reason: reasons.slice(0, 3).join(", "),
          });
        }
      });

      setAlerts(generated);
      setLoading(false);
    };

    fetchAlerts();
  }, []);

  /* ================= UI ================= */

  if (loading) {
    return <p className="text-center text-gray-500">Loading alerts...</p>;
  }

  if (alerts.length === 0) {
    return (
      <p className="text-center text-green-600 font-medium">
        ✅ No emergency alerts at the moment
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {alerts.map((alert) => (
        <div
          key={alert.state}
          className={`border-l-4 ${
            alert.level === "Critical"
              ? "border-red-600 bg-red-50"
              : "border-orange-500 bg-orange-50"
          } rounded-lg p-6 shadow`}
        >
          <div className="flex justify-between items-start">
            <h3
              className={`text-xl font-semibold ${
                alert.level === "Critical"
                  ? "text-red-700"
                  : "text-orange-700"
              }`}
            >
              {alert.state}
            </h3>
            <span
              className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                alert.level === "Critical"
                  ? "bg-red-600 text-white"
                  : "bg-orange-500 text-white"
              }`}
            >
              {alert.level}
            </span>
          </div>

          <p className="mt-2 text-gray-700">
            <strong>Predicted Demand:</strong>{" "}
            {alert.demand.toLocaleString()} ML
          </p>

          <p className="mt-2 text-sm text-gray-600">
            <strong>Reason:</strong> {alert.reason}
          </p>
        </div>
      ))}
    </div>
  );
}
