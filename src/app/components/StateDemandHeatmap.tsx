const stateDemandForecast = [
  { state: "Maharashtra", demand: 21000 },
  { state: "Uttar Pradesh", demand: 20600 },
  { state: "Tamil Nadu", demand: 17600 },
  { state: "Karnataka", demand: 16300 },
  { state: "Gujarat", demand: 15400 },
  { state: "Rajasthan", demand: 14900 },
  { state: "West Bengal", demand: 14100 },
  { state: "Madhya Pradesh", demand: 13800 },
  { state: "Bihar", demand: 12900 },
  { state: "Telangana", demand: 12100 },
];

// utility to map demand → color
function getHeatColor(value: number) {
  if (value > 19000) return "bg-red-600";
  if (value > 16000) return "bg-orange-500";
  if (value > 14000) return "bg-yellow-400";
  return "bg-green-500";
}

export function StateDemandHeatmap() {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-4">
        Forecasted Water Demand Heatmap (State-wise)
      </h3>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stateDemandForecast.map((item) => (
          <div
            key={item.state}
            className={`${getHeatColor(item.demand)} text-white rounded-lg p-4 text-center`}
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
    </div>
  );
}
