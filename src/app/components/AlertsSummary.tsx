export function AlertsSummary() {
  return (
    <div className="bg-red-600 text-white rounded-lg p-6 shadow">
      <h2 className="text-2xl font-bold">
        🚨 Emergency Water Demand Alerts
      </h2>
      <p className="mt-1 text-sm opacity-90">
        The following states have entered critical or high-demand zones based on
        AI-driven demand forecasts.
      </p>
    </div>
  );
}
