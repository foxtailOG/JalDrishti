import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const comparisonData = [
  { category: "Residential", current: 450, previous: 420 },
  { category: "Commercial", current: 280, previous: 260 },
  { category: "Industrial", current: 380, previous: 350 },
  { category: "Agricultural", current: 520, previous: 480 },
];

export function UsageComparisonBar() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="current" fill="#0891b2" name="Current Month" />
            <Bar dataKey="previous" fill="#06b6d4" name="Previous Month" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}