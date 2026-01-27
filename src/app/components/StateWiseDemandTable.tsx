import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

const stateData = [
  { state: "Maharashtra", demand: 450, capacity: 500, utilization: "90%", status: "High" },
  { state: "Gujarat", demand: 380, capacity: 420, utilization: "90%", status: "High" },
  { state: "Tamil Nadu", demand: 320, capacity: 380, utilization: "84%", status: "Medium" },
  { state: "Karnataka", demand: 290, capacity: 350, utilization: "83%", status: "Medium" },
  { state: "Rajasthan", demand: 280, capacity: 340, utilization: "82%", status: "Medium" },
  { state: "Uttar Pradesh", demand: 520, capacity: 650, utilization: "80%", status: "Medium" },
];

export function StateWiseDemandTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>State-wise Water Demand</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">State</th>
                <th className="text-right p-2">Demand (MLD)</th>
                <th className="text-right p-2">Capacity (MLD)</th>
                <th className="text-right p-2">Utilization</th>
                <th className="text-center p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {stateData.map((state) => (
                <tr key={state.state} className="border-b hover:bg-gray-50">
                  <td className="p-2 font-medium">{state.state}</td>
                  <td className="p-2 text-right">{state.demand}</td>
                  <td className="p-2 text-right">{state.capacity}</td>
                  <td className="p-2 text-right">{state.utilization}</td>
                  <td className="p-2 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      state.status === "High" 
                        ? "bg-red-100 text-red-800" 
                        : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {state.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}