import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= CONFIG ================= */

const ALERT_CONFIG = {
  rainfallLow: 25,
  reservoirLow: 45,
  highDemandRatio: 0.75,
  tempHigh: 35,
  criticalScore: 4,
  highScore: 2,
};

/* ================= TYPES ================= */

type AlertLevel = "Critical" | "High";

interface Alert {
  state: string;
  demand: number;
  reason: string;
  level: AlertLevel;
}

interface RawRow {
  state: string;
  weekly_consumption: number;
  weekly_rainfall: number;
  reservoir_level: number;
  temperature: number;
}

/* ================= ALERT ENGINE ================= */

function evaluateStateRisk(
  rowAgg: {
    demand: number;
    rainfall: number;
    reservoir: number;
    temperature: number;
    count: number;
  },
  maxDemand: number
): Alert | null {
  const avgRainfall = rowAgg.rainfall / rowAgg.count;
  const avgReservoir = rowAgg.reservoir / rowAgg.count;
  const avgTemp = rowAgg.temperature / rowAgg.count;
  const demandRatio = rowAgg.demand / maxDemand;

  let score = 0;
  const reasons: string[] = [];

  if (avgRainfall < ALERT_CONFIG.rainfallLow) {
    score += 2;
    reasons.push("Low rainfall");
  }

  if (avgReservoir < ALERT_CONFIG.reservoirLow) {
    score += 2;
    reasons.push("Low reservoir levels");
  }

  if (demandRatio > ALERT_CONFIG.highDemandRatio) {
    score += 2;
    reasons.push("High water demand");
  }

  if (avgTemp > ALERT_CONFIG.tempHigh) {
    score += 1;
    reasons.push("High temperature");
  }

  if (score < ALERT_CONFIG.highScore) return null;

  return {
    state: "",
    demand: Math.round(rowAgg.demand),
    level: score >= ALERT_CONFIG.criticalScore ? "Critical" : "High",
    reason: reasons.slice(0, 3).join(", "),
  };
}

/* ================= DATA HOOK ================= */

function useAlertsData() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          "state, weekly_consumption, weekly_rainfall, reservoir_level, temperature"
        );

      if (error || !data) {
        console.error(error);
        setLoading(false);
        return;
      }

      const stateAgg: Record<
        string,
        {
          demand: number;
          rainfall: number;
          reservoir: number;
          temperature: number;
          count: number;
        }
      > = {};

      data.forEach((r: RawRow) => {
        if (!stateAgg[r.state]) {
          stateAgg[r.state] = {
            demand: 0,
            rainfall: 0,
            reservoir: 0,
            temperature: 0,
            count: 0,
          };
        }

        stateAgg[r.state].demand += r.weekly_consumption || 0;
        stateAgg[r.state].rainfall += r.weekly_rainfall || 0;
        stateAgg[r.state].reservoir += r.reservoir_level || 0;
        stateAgg[r.state].temperature += r.temperature || 0;
        stateAgg[r.state].count += 1;
      });

      const maxDemand = Math.max(
        ...Object.values(stateAgg).map((s) => s.demand),
        1
      );

      const generated: Alert[] = [];

      Object.entries(stateAgg).forEach(([state, agg]) => {
        const result = evaluateStateRisk(agg, maxDemand);
        if (result) {
          generated.push({ ...result, state });
        }
      });

      setAlerts(generated);
      setLastUpdated(new Date().toLocaleString());
      setLoading(false);
    };

    fetchAlerts();
  }, []);

  return { alerts, loading, lastUpdated };
}

/* ================= PAGE ================= */

export function AlertsPage() {
  const { alerts, loading, lastUpdated } = useAlertsData();

  const criticalCount = useMemo(
    () => alerts.filter((a) => a.level === "Critical").length,
    [alerts]
  );

  const highCount = useMemo(
    () => alerts.filter((a) => a.level === "High").length,
    [alerts]
  );

  return (
    <div className="space-y-8">
      <AlertsSummary
        criticalCount={criticalCount}
        highCount={highCount}
        loading={loading}
        lastUpdated={lastUpdated}
      />

      <EmergencyAlertList alerts={alerts} loading={loading} />

      <AlertRecommendations />
    </div>
  );
}

/* ================= COMPONENTS ================= */

function AlertsSummary({
  criticalCount,
  highCount,
  loading,
  lastUpdated,
}: {
  criticalCount: number;
  highCount: number;
  loading: boolean;
  lastUpdated: string;
}) {
  return (
    <div className="bg-red-600 text-white rounded-lg p-6 shadow">
      <h2 className="text-2xl font-bold">🚨 Emergency Water Alerts</h2>

      {loading ? (
        <p className="mt-3 text-sm">Loading alert summary…</p>
      ) : (
        <>
          <p className="mt-2 text-sm">
            {criticalCount + highCount} states require immediate attention.
          </p>

          <div className="mt-4 flex gap-4 text-sm">
            <div className="bg-red-700 px-4 py-2 rounded">
              🔴 Critical: {criticalCount}
            </div>
            <div className="bg-orange-500 px-4 py-2 rounded">
              🟠 High: {highCount}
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

function EmergencyAlertList({
  alerts,
  loading,
}: {
  alerts: Alert[];
  loading: boolean;
}) {
  if (loading) {
    return <p className="text-center text-gray-500">Loading alerts…</p>;
  }

  if (!alerts.length) {
    return (
      <p className="text-center text-green-600 font-medium">
        ✅ No emergency alerts detected
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {alerts.map((a) => (
        <div
          key={a.state}
          className={`border-l-4 rounded-lg p-6 shadow ${
            a.level === "Critical"
              ? "border-red-600 bg-red-50"
              : "border-orange-500 bg-orange-50"
          }`}
        >
          <div className="flex justify-between">
            <h3 className="text-lg font-semibold">{a.state}</h3>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                a.level === "Critical"
                  ? "bg-red-600 text-white"
                  : "bg-orange-500 text-white"
              }`}
            >
              {a.level}
            </span>
          </div>

          <p className="mt-2">
            <strong>Predicted Demand:</strong>{" "}
            {a.demand.toLocaleString()} ML
          </p>

          <p className="mt-2 text-sm text-gray-600">
            <strong>Reason:</strong> {a.reason}
          </p>
        </div>
      ))}
    </div>
  );
}

function AlertRecommendations() {
  const actions = [
    "Initiate controlled water supply scheduling",
    "Issue public water conservation advisories",
    "Increase reservoir & pipeline monitoring",
    "Coordinate with disaster management authorities",
    "Deploy emergency water tankers if required",
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-3">
        Recommended Actions
      </h3>

      <ul className="list-disc list-inside text-gray-600 space-y-2">
        {actions.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
}
