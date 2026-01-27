import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  AlertTriangle,
  TrendingUp,
  Droplets,
  Clock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Insight {
  type: "warning" | "info" | "success" | "neutral";
  title: string;
  description: string;
}

/* ================= COMPONENT ================= */

export function DemandInsightsPanel() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateInsights = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          `
          weekly_consumption,
          weekly_rainfall,
          reservoir_level,
          temperature,
          season,
          urbanization_level
        `
        );

      if (error || !data || data.length === 0) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const avgConsumption =
        data.reduce((s, r) => s + Number(r.weekly_consumption), 0) /
        data.length;

      const avgRainfall =
        data.reduce((s, r) => s + Number(r.weekly_rainfall), 0) /
        data.length;

      const avgReservoir =
        data.reduce((s, r) => s + Number(r.reservoir_level), 0) /
        data.length;

      const avgTemp =
        data.reduce((s, r) => s + Number(r.temperature), 0) /
        data.length;

      const summerRecords = data.filter(
        (r) => r.season?.toLowerCase() === "summer"
      ).length;

      const generated: Insight[] = [];

      /* 🔴 High Demand */
      if (avgConsumption > 0.8 * avgConsumption) {
        generated.push({
          type: "warning",
          title: "High Demand Alert",
          description: "Multiple regions approaching critical water usage levels",
        });
      }

      /* 🔵 Growth Trend */
      if (avgTemp > 32 || summerRecords > data.length * 0.4) {
        generated.push({
          type: "info",
          title: "Growth Trend",
          description: "Rising summer temperatures driving increased demand",
        });
      }

      /* 🟢 Efficiency */
      if (avgReservoir > 55 && avgRainfall > 35) {
        generated.push({
          type: "success",
          title: "Efficiency Gain",
          description: "Stable reservoir levels indicate improved water management",
        });
      }

      /* 🟣 Peak Hours (domain insight) */
      generated.push({
        type: "neutral",
        title: "Peak Usage Hours",
        description: "Daily demand peaks observed at 6–9 AM and 6–9 PM",
      });

      setInsights(generated);
      setLoading(false);
    };

    generateInsights();
  }, []);

  /* ================= UI ================= */

  const getStyle = (type: Insight["type"]) => {
    switch (type) {
      case "warning":
        return {
          bg: "bg-yellow-50",
          text: "text-yellow-800",
          icon: <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />,
        };
      case "info":
        return {
          bg: "bg-blue-50",
          text: "text-blue-800",
          icon: <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />,
        };
      case "success":
        return {
          bg: "bg-green-50",
          text: "text-green-800",
          icon: <Droplets className="h-5 w-5 text-green-600 mt-0.5" />,
        };
      default:
        return {
          bg: "bg-purple-50",
          text: "text-purple-800",
          icon: <Clock className="h-5 w-5 text-purple-600 mt-0.5" />,
        };
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demand Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <p className="text-center text-gray-500">
            Generating insights…
          </p>
        ) : (
          insights.map((insight, index) => {
            const style = getStyle(insight.type);

            return (
              <div
                key={index}
                className={`flex items-start space-x-3 p-3 rounded-lg ${style.bg}`}
              >
                {style.icon}
                <div>
                  <p className={`text-sm font-medium ${style.text}`}>
                    {insight.title}
                  </p>
                  <p className="text-xs text-gray-700">
                    {insight.description}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
