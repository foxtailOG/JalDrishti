import { Card } from "../components/ui/card";
import { AlertTriangle, Droplets } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { useMemo } from "react";

type AreaType = "central" | "north" | "south" | "east" | "west";

interface DroughtRiskIndicatorProps {
  area: AreaType;
}

export function DroughtRiskIndicator({ area }: DroughtRiskIndicatorProps) {
  const riskData = useMemo(() => {
    const risks: Record<AreaType, { risk: number; reservoir: number; days: number }> = {
      central: { risk: 35, reservoir: 68, days: 45 },
      north: { risk: 22, reservoir: 78, days: 62 },
      south: { risk: 58, reservoir: 42, days: 28 },
      east: { risk: 41, reservoir: 55, days: 38 },
      west: { risk: 28, reservoir: 72, days: 52 },
    };
    return risks[area];
  }, [area]);

  const riskLevel = riskData.risk;
  const riskStatus = riskLevel < 30 ? "Low" : riskLevel < 60 ? "Moderate" : "High";
  const riskColor = riskLevel < 30 ? "green" : riskLevel < 60 ? "yellow" : "red";

  const getColorClasses = () => {
    if (riskColor === "green") return { 
      bg: "bg-green-500", 
      text: "text-green-700", 
      badgeBg: "bg-green-100",
      gaugeBg: "bg-green-100"
    };
    if (riskColor === "yellow") return { 
      bg: "bg-yellow-500", 
      text: "text-yellow-700", 
      badgeBg: "bg-yellow-100",
      gaugeBg: "bg-yellow-100"
    };
    return { 
      bg: "bg-red-500", 
      text: "text-red-700", 
      badgeBg: "bg-red-100",
      gaugeBg: "bg-red-100"
    };
  };

  const colors = getColorClasses();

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
          <h3 className="font-bold text-lg text-gray-900">Drought Risk Indicator</h3>
          <p className="text-sm text-gray-500 mt-1">30-Day Risk - {areaLabels[area]}</p>
        </div>
        <AlertTriangle className={`w-6 h-6 ${colors.text}`} />
      </div>

      {/* Gauge */}
      <div className="relative h-40 flex items-center justify-center mb-6">
        <div className="relative w-48 h-48">
          {/* Background circle */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={riskColor === "green" ? "#22c55e" : riskColor === "yellow" ? "#eab308" : "#ef4444"}
              strokeWidth="8"
              strokeDasharray={`${riskLevel * 2.51} 251.2`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Droplets className={`w-8 h-8 mb-2 ${colors.text}`} />
            <span className="text-3xl font-bold text-gray-900">{riskLevel}%</span>
            <span className="text-sm text-gray-500">Risk Level</span>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-center gap-3">
        <Badge className={`${colors.badgeBg} ${colors.text} text-sm px-4 py-2 font-medium`}>
          {riskStatus} Risk
        </Badge>
        <span className="text-sm text-gray-600">
          {riskStatus === "Low" ? "Water supply stable" : 
           riskStatus === "Moderate" ? "Monitor closely" : 
           "Conservation recommended"}
        </span>
      </div>

      {/* Additional Info */}
      <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-500">Reservoir Level</p>
          <p className="text-lg font-bold text-gray-900">{riskData.reservoir}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Days to Critical</p>
          <p className="text-lg font-bold text-gray-900">{riskData.days} days</p>
        </div>
      </div>
    </Card>
  );
}