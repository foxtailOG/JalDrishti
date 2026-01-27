import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DemandTrendCardProps {
  area: any;
  timeRange: any;
}

const mockData = [
  { month: "Jan", demand: 2100, forecast: 2150 },
  { month: "Feb", demand: 2200, forecast: 2250 },
  { month: "Mar", demand: 2350, forecast: 2400 },
  { month: "Apr", demand: 2450, forecast: 2500 },
  { month: "May", demand: 2600, forecast: 2650 },
  { month: "Jun", demand: 2750, forecast: 2800 },
];

export function DemandTrendCard({ area, timeRange }: DemandTrendCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Water Demand Trend - {area} ({timeRange})</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={mockData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="demand" stroke="#0891b2" strokeWidth={2} />
            <Line type="monotone" dataKey="forecast" stroke="#06b6d4" strokeDasharray="5 5" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}