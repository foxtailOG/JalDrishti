import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card } from "../components/ui/card";
import { TrendingUp } from "lucide-react";
import { useMemo } from "react";

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface WaterConsumptionChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

const generateData = (days: number, areaMultiplier: number) => {
  const data = [];
  const daysLabel = days <= 7 ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : null;
  
  for (let i = 0; i < days; i++) {
    const baseConsumption = 2000 + Math.random() * 500;
    data.push({
      day: daysLabel ? daysLabel[i % 7] : `Day ${i + 1}`,
      consumption: Math.round(baseConsumption * areaMultiplier),
      forecast: Math.round((baseConsumption + (Math.random() - 0.5) * 100) * areaMultiplier),
    });
  }
  return data;
};

export function WaterConsumptionChart({ timeRange, area }: WaterConsumptionChartProps) {
  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;
  
  const areaMultipliers: Record<AreaType, number> = {
    central: 1.2,
    north: 0.9,
    south: 1.0,
    east: 1.1,
    west: 0.85,
  };

  const data = useMemo(() => {
    return generateData(days, areaMultipliers[area]);
  }, [days, area]);

  const areaLabels: Record<AreaType, string> = {
    central: "Central District",
    north: "North District",
    south: "South District",
    east: "East District",
    west: "West District",
  };

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-lg text-gray-900">Weekly Water Consumption</h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} - {timeRange} Period (Million Liters)
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-lg">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-medium">+5.2% accuracy</span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="day" 
            stroke="#6b7280"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            interval={days > 30 ? Math.floor(days / 10) : days > 7 ? 2 : 0}
          />
          <YAxis 
            stroke="#6b7280"
            tick={{ fill: "#6b7280", fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "white", 
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
            }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: "20px" }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="consumption" 
            stroke="#0891b2" 
            strokeWidth={3}
            dot={days <= 7 ? { fill: "#0891b2", r: 4 } : false}
            activeDot={{ r: 6 }}
            name="Actual Consumption"
          />
          <Line 
            type="monotone" 
            dataKey="forecast" 
            stroke="#06b6d4" 
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={days <= 7 ? { fill: "#06b6d4", r: 4 } : false}
            activeDot={{ r: 6 }}
            name="Forecasted"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}