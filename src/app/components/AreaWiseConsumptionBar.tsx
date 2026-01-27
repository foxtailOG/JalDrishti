import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const areaData = [
  { area: "North", consumption: 580, target: 650 },
  { area: "South", consumption: 720, target: 800 },
  { area: "East", consumption: 450, target: 500 },
  { area: "West", consumption: 680, target: 750 },
  { area: "Central", consumption: 520, target: 600 },
];

export function AreaWiseConsumptionBar() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Area-wise Consumption</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={areaData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="area" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="consumption" fill="#0891b2" />
            <Bar dataKey="target" fill="#e2e8f0" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}