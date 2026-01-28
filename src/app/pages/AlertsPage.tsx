import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface Alert {
  state: string;
  demand: number;
  reason: string;
  level: "Critical" | "High";
}

/* ================= MAIN PAGE COMPONENT ================= */

export function AlertsPage() {
  return (
    <div className="space-y-8">
      <AlertsSummary />
      <EmergencyAlertCard />
      <AlertRecommendations />
    </div>
  );
}

/* ================= COMPONENTS ================= */

/* === 1. Recommended Actions Card === */
export function AlertRecommendations() {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-3">
        Recommended Actions
      </h3>

      <ul className="list-disc list-inside text-gray-600 space-y-2">
        <li>Initiate controlled water supply scheduling</li>
        <li>Issue public water conservation advisories</li>
        <li>Increase monitoring of reservoirs and pipelines</li>
        <li>Coordinate with disaster management authorities</li>
        <li>Deploy emergency water tankers if required</li>
      </ul>
    </div>
  );
}

/* === 2. Emergency Alerts Summary === */
export function AlertsSummary() {
  const [criticalCount, setCriticalCount] = useState(0);
  const [highCount, setHighCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const fetchAlertsSummary = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("water_consumption")
        .select("state, drought_risk");

      if (error || !data) {
        console.error("Alerts summary fetch error:", error);
        setLoading(false);
        return;
      }

      const map = new Map<string, "High" | "Critical">();

      data.forEach((row: any) => {
        const prev = map.get(row.state);

        if (!prev) {
          map.set(row.state, row.drought_risk);
        } else {
          if (prev === "High" && row.drought_risk === "Critical") {
            map.set(row.state, "Critical");
          }
        }
      });

      setCriticalCount([...map.values()].filter(r => r === "Critical").length);
      setHighCount([...map.values()].filter(r => r === "High").length);
      setLastUpdated(new Date().toLocaleString());
      setLoading(false);
    };

    fetchAlertsSummary();
  }, []);

  return (
    <div className="bg-red-600 text-white rounded-lg p-6 shadow">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        🚨 Emergency Water Demand Alerts
      </h2>

      {loading ? (
        <p className="mt-3 text-sm opacity-90">Loading alert summary...</p>
      ) : (
        <>
          <p className="mt-2 text-sm opacity-90">
            AI-driven monitoring has detected{" "}
            <strong>{criticalCount + highCount}</strong> states under stress.
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <div className="bg-red-700 px-4 py-2 rounded-lg">
              🔴 Critical States: <strong>{criticalCount}</strong>
            </div>
            <div className="bg-orange-500 px-4 py-2 rounded-lg">
              🟠 High Risk States: <strong>{highCount}</strong>
            </div>
          </div>

          <p className="mt-4 text-xs opacity-80">
            Last updated: {lastUpdated}
          </p>
        </>
      )}
    </div>
  );
}

/* === 3. Detailed Emergency Alert Cards === */
export function EmergencyAlertCard() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("water_consumption")
        .select(`
          state,
          weekly_consumption,
          weekly_rainfall,
          reservoir_level,
          drought_risk,
          population
        `);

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

      data.forEach((row: any) => {
        if (!stateAgg[row.state]) {
          stateAgg[row.state] = {
            demand: 0,
            rainfall: 0,
            reservoir: 0,
            risk: row.drought_risk || "High",
            population: Number(row.population) || 0,
            count: 0
          };
        }

        stateAgg[row.state].demand += Number(row.weekly_consumption) || 0;
        stateAgg[row.state].rainfall += Number(row.weekly_rainfall) || 0;
        stateAgg[row.state].reservoir += Number(row.reservoir_level) || 0;
        stateAgg[row.state].count += 1;
      });

      const maxDemand = Math.max(
        ...Object.values(stateAgg).map((s) => s.demand),
        1 // avoid division by zero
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
        if (s.population > 50000000) reasons.push("High population pressure");

        if (reasons.length >= 2) {
          generated.push({
            state,
            demand: Math.round(s.demand),
            level: reasons.length >= 3 ? "Critical" : "High",
            reason: reasons.slice(0, 3).join(", ")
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
                alert.level === "Critical" ? "text-red-700" : "text-orange-700"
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
