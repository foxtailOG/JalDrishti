import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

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

      const uniqueStates = new Map<string, string>();

      // keep highest risk per state
      data.forEach((row) => {
        if (!uniqueStates.has(row.state)) {
          uniqueStates.set(row.state, row.drought_risk);
        } else {
          const prev = uniqueStates.get(row.state);
          if (prev === "High" && row.drought_risk === "Critical") {
            uniqueStates.set(row.state, "Critical");
          }
        }
      });

      const critical = [...uniqueStates.values()].filter(
        (r) => r === "Critical"
      ).length;

      const high = [...uniqueStates.values()].filter(
        (r) => r === "High"
      ).length;

      setCriticalCount(critical);
      setHighCount(high);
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
