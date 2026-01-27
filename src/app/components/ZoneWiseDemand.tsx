import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const zoneData = [
  { zone: "North", demand: 580, capacity: 650 },
  { zone: "South", demand: 720, capacity: 800 },
  { zone: "East", demand: 450, capacity: 500 },
  { zone: "West", demand: 680, capacity: 750 },
  { zone: "Central", demand: 520, capacity: 600 },
];

export function ZoneWiseDemand() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Zone-wise Water Demand</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={zoneData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="zone" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="demand" fill="#0891b2" />
            <Bar dataKey="capacity" fill="#e2e8f0" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}