const stateWeeklyData = [
  {
    state: "Maharashtra",
    w1: "18,200",
    w2: "19,400",
    w3: "20,300",
    w4: "21,100",
  },
  {
    state: "Uttar Pradesh",
    w1: "17,500",
    w2: "18,900",
    w3: "19,800",
    w4: "20,600",
  },
  {
    state: "Karnataka",
    w1: "14,100",
    w2: "14,900",
    w3: "15,700",
    w4: "16,300",
  },
  {
    state: "Tamil Nadu",
    w1: "15,300",
    w2: "16,100",
    w3: "16,900",
    w4: "17,600",
  },
  {
    state: "Gujarat",
    w1: "13,200",
    w2: "14,000",
    w3: "14,800",
    w4: "15,400",
  },
];

export function WeeklyDemandTable() {
  return (
    <div className="bg-white rounded-lg shadow p-6 overflow-x-auto">
      <h3 className="text-xl font-semibold mb-4">
        State-wise Weekly Water Demand Prediction (India)
      </h3>

      <table className="min-w-full text-sm">
        <thead className="border-b text-gray-500">
          <tr>
            <th className="text-left py-2">State</th>
            <th className="text-left py-2">Week 1</th>
            <th className="text-left py-2">Week 2</th>
            <th className="text-left py-2">Week 3</th>
            <th className="text-left py-2">Week 4</th>
          </tr>
        </thead>

        <tbody>
          {stateWeeklyData.map((row) => (
            <tr key={row.state} className="border-b last:border-0">
              <td className="py-2 font-medium">{row.state}</td>
              <td className="py-2">{row.w1} ML</td>
              <td className="py-2">{row.w2} ML</td>
              <td className="py-2">{row.w3} ML</td>
              <td className="py-2">{row.w4} ML</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
