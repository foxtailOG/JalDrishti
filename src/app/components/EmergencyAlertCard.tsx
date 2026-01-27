interface Alert {
  state: string;
  demand: number;
  reason: string;
  level: "Critical" | "High";
}

const emergencyAlerts: Alert[] = [
  {
    state: "Maharashtra",
    demand: 21000,
    reason: "Extreme industrial and urban water consumption",
    level: "Critical",
  },
  {
    state: "Uttar Pradesh",
    demand: 20600,
    reason: "High population density and low rainfall",
    level: "Critical",
  },
  {
    state: "Tamil Nadu",
    demand: 17600,
    reason: "Prolonged dry spell and reservoir depletion",
    level: "High",
  },
  {
    state: "Karnataka",
    demand: 16300,
    reason: "Rising summer demand in metro regions",
    level: "High",
  },
];

export function EmergencyAlertCard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {emergencyAlerts.map((alert) => (
        <div
          key={alert.state}
          className="border-l-4 border-red-600 bg-red-50 rounded-lg p-6 shadow"
        >
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-semibold text-red-700">
              {alert.state}
            </h3>
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-red-600 text-white">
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
