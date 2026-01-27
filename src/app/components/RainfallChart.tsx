import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card } from "../components/ui/card";
import { Cloud } from "lucide-react";
import { useMemo } from "react";

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface RainfallChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

const generateData = (days: number, areaMultiplier: number) => {
  const data = [];
  const daysLabel = days <= 7 ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : null;
  
  for (let i = 0; i < days; i++) {
    const baseRainfall = 10 + Math.random() * 20;
    data.push({
      day: daysLabel ? daysLabel[i % 7] : `Day ${i + 1}`,
      rainfall: Math.round(baseRainfall * areaMultiplier),
      reservoir: Math.round(baseRainfall * 0.7 * areaMultiplier),
    });
  }
  return data;
};

export function RainfallChart({ timeRange, area }: RainfallChartProps) {
  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;
  
  const areaMultipliers: Record<AreaType, number> = {
    central: 1.0,
    north: 1.3,
    south: 0.8,
    east: 0.9,
    west: 1.2,
  };

  const data = useMemo(() => {
    return generateData(days, areaMultipliers[area]);
  }, [days, area]);

  const totalRainfall = data.reduce((sum, item) => sum + item.rainfall, 0);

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
          <h3 className="font-bold text-lg text-gray-900">Weekly Rainfall & Reservoir Levels</h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} - {timeRange} Period (Precipitation mm & Reservoir Inflow)
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg">
          <Cloud className="w-4 h-4" />
          <span className="text-sm font-medium">{totalRainfall}mm total</span>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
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
            label={{ value: 'mm', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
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
          />
          <Bar 
            dataKey="rainfall" 
            fill="#3b82f6" 
            radius={[8, 8, 0, 0]}
            name="Rainfall"
          />
          <Bar 
            dataKey="reservoir" 
            fill="#14b8a6" 
            radius={[8, 8, 0, 0]}
            name="Reservoir Inflow"
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}