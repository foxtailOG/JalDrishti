export function AnalyticsInsights() {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-3">
        Model Interpretation & State-level Insights
      </h3>

      <ul className="list-disc list-inside text-gray-600 space-y-2">
        <li>Maharashtra shows the highest projected weekly demand</li>
        <li>Northern states show steady week-on-week growth</li>
        <li>Industrial states consume more than agrarian states</li>
        <li>Rainfall and population density were key ML features</li>
        <li>Overall prediction confidence ~92%</li>
      </ul>
    </div>
  );
}
