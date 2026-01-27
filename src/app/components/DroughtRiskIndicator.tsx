import { Card } from "../components/ui/card";
import { AlertTriangle, Droplets } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type AreaType = "central" | "north" | "south" | "east" | "west";

interface DroughtRiskIndicatorProps {
  area: AreaType;
}

/* ================= STATE → AREA MAP ================= */

const STATE_TO_AREA: Record<string, AreaType> = {
  Maharashtra: "west",
  Gujarat: "west",
  Rajasthan: "west",

  UttarPradesh: "north",
  Delhi: "north",
  Punjab: "north",
  Haryana: "north",

  Karnataka: "south",
  TamilNadu: "south",
  Kerala: "south",
  Telangana: "south",
  AndhraPradesh: "south",

  WestBengal: "east",
  Odisha: "east",
  Bihar: "east",

  MadhyaPradesh: "central",
  Chhattisgarh: "central",
};

/* ================= COMPONENT ================= */

export function DroughtRiskIndicator({ area }: DroughtRiskIndicatorProps) {
  const [risk, setRisk] = useState(0);
  const [reservoir, setReservoir] = useState(0);
  const [daysToCritical, setDaysToCritical] = useState(0);

  useEffect(() => {
    const fetchRiskData = async () => {
      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          `
          state,
          weekly_rainfall,
          reservoir_level,
          temperature,
          weekly_consumption,
          urbanization_level
        `
        );

      if (error || !data) {
        console.error("Supabase error:", error);
        return;
      }

      /* ===== Filter by Area ===== */
      const filtered = data.filter(
        (row) => STATE_TO_AREA[row.state] === area
      );

      if (filtered.length === 0) return;

      /* ===== Averages ===== */
      const avgRainfall =
        filtered.reduce((s, r) => s + Number(r.weekly_rainfall), 0) /
        filtered.length;

      const avgReservoir =
        filtered.reduce((s, r) => s + Number(r.reservoir_level), 0) /
        filtered.length;

      const avgTemp =
        filtered.reduce((s, r) => s + Number(r.temperature), 0) /
        filtered.length;

      const avgUrban =
        filtered.reduce((s, r) => s + Number(r.urbanization_level), 0) /
        filtered.length;

      /* ===== Risk Formula (Explainable) ===== */
      let riskScore = 0;

      if (avgRainfall < 20) riskScore += 30;
      else if (avgRainfall < 40) riskScore += 20;

      if (avgReservoir < 40) riskScore += 30;
      else if (avgReservoir < 60) riskScore += 15;

      if (avgTemp > 35) riskScore += 20;
      else if (avgTemp > 30) riskScore += 10;

      if (avgUrban > 70) riskScore += 10;

      riskScore = Math.min(100, Math.round(riskScore));

      setRisk(riskScore);
      setReservoir(Math.round(avgReservoir));
      setDaysToCritical(
        riskScore > 70 ? 20 : riskScore > 40 ? 35 : 60
      );
    };

    fetchRiskData();
  }, [area]);

  /* ================= UI LOGIC ================= */

  const riskStatus =
    risk < 30 ? "Low" : risk < 60 ? "Moderate" : "High";

  const riskColor =
    risk < 30 ? "green" : risk < 60 ? "yellow" : "red";

  const colors =
    riskColor === "green"
      ? { bg: "bg-green-500", text: "text-green-700", badge: "bg-green-100" }
      : riskColor === "yellow"
      ? { bg: "bg-yellow-500", text: "text-yellow-700", badge: "bg-yellow-100" }
      : { bg: "bg-red-500", text: "text-red-700", badge: "bg-red-100" };

  const areaLabels: Record<AreaType, string> = {
    central: "Central India",
    north: "North India",
    south: "South India",
    east: "East India",
    west: "West India",
  };

  return (
    <Card className="p-6 shadow-md">
      <div className="flex justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg">Drought Risk Indicator</h3>
          <p className="text-sm text-gray-500">
            30-Day Forecast • {areaLabels[area]}
          </p>
        </div>
        <AlertTriangle className={`w-6 h-6 ${colors.text}`} />
      </div>

      {/* Gauge */}
      <div className="relative flex justify-center my-6">
        <svg className="w-44 h-44 -rotate-90">
          <circle cx="88" cy="88" r="70" stroke="#e5e7eb" strokeWidth="10" fill="none" />
          <circle
            cx="88"
            cy="88"
            r="70"
            stroke={colors.bg.replace("bg-", "#")}
            strokeWidth="10"
            strokeDasharray={`${risk * 4.4} 440`}
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Droplets className={`w-8 h-8 ${colors.text}`} />
          <span className="text-3xl font-bold">{risk}%</span>
          <span className="text-sm text-gray-500">Risk Level</span>
        </div>
      </div>

      {/* Badge */}
      <div className="flex justify-center gap-3 items-center">
        <Badge className={`${colors.badge} ${colors.text} px-4 py-1`}>
          {riskStatus} Risk
        </Badge>
        <span className="text-sm text-gray-600">
          {riskStatus === "Low"
            ? "Water supply stable"
            : riskStatus === "Moderate"
            ? "Monitor usage closely"
            : "Immediate conservation needed"}
        </span>
      </div>

      {/* Footer */}
      <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t">
        <div>
          <p className="text-xs text-gray-500">Reservoir Level</p>
          <p className="text-lg font-bold">{reservoir}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Days to Critical</p>
          <p className="text-lg font-bold">{daysToCritical} days</p>
        </div>
      </div>
    </Card>
  );
}
