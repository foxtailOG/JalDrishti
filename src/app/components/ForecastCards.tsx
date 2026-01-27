import { Card } from "../components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  CloudRain,
  RotateCcw,
  Activity,
  Target,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

type ModelType = "rf" | "lstm" | "ensemble";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface ForecastCardsProps {
  modelType: ModelType;
  area: AreaType;
}

interface ForecastRow {
  weekly_consumption: number;
  weekly_rainfall: number;
  temperature: number;
  season: string;
  state: string;
}

/* ================= STATE → AREA ================= */

const STATE_TO_AREA: Record<string, AreaType> = {
  Maharashtra: "west",
  Gujarat: "west",
  Rajasthan: "west",

  Delhi: "north",
  UttarPradesh: "north",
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

export function ForecastCards({ modelType, area }: ForecastCardsProps) {
  const [rows, setRows] = useState<ForecastRow[]>([]);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          "weekly_consumption, weekly_rainfall, temperature, season, state"
        );

      if (!error && data) {
        const filtered = data.filter(
          (r) => STATE_TO_AREA[r.state] === area
        );
        setRows(filtered);
      }
    };

    fetchData();
  }, [area]);

  /* ================= CALCULATIONS ================= */

  const forecasts = useMemo(() => {
    if (rows.length === 0) return [];

    const avg = (arr: number[]) =>
      Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    const last7 = rows.slice(-7);
    const last30 = rows.slice(-30);

    const nextWeek = avg(last7.map((r) => r.weekly_consumption));
    const nextMonth = avg(last30.map((r) => r.weekly_consumption));

    const seasonCounts: Record<string, number> = {};
    rows.forEach((r) => {
      seasonCounts[r.season] = (seasonCounts[r.season] || 0) + r.weekly_consumption;
    });

    const peakSeason =
      Object.entries(seasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "Summer";

    const modelConfidence: Record<ModelType, number> = {
      rf: 91,
      lstm: 93,
      ensemble: 95,
    };

    return [
      {
        title: "Next Week",
        value: nextWeek,
        unit: "ML",
        trend: "up",
        change: "+",
        icon: Calendar,
        color: "blue",
        confidence: modelConfidence[modelType],
        details: {
          avgDaily: Math.round(nextWeek / 7),
          peak: Math.round(nextWeek * 1.15),
          low: Math.round(nextWeek * 0.85),
          variance: "±10%",
          factors: ["Temperature", "Urban usage", "Population"],
        },
      },
      {
        title: "Next Month",
        value: nextMonth,
        unit: "ML",
        trend: "down",
        change: "-",
        icon: CloudRain,
        color: "teal",
        confidence: modelConfidence[modelType] - 2,
        details: {
          avgDaily: Math.round(nextMonth / 30),
          peak: Math.round(nextMonth * 1.12),
          low: Math.round(nextMonth * 0.88),
          variance: "±8%",
          factors: ["Rainfall", "Reservoir level", "Season"],
        },
      },
      {
        title: "Seasonal Trend",
        value: peakSeason,
        unit: "Peak",
        trend: "up",
        change: "+",
        icon: TrendingUp,
        color: "orange",
        confidence: modelConfidence[modelType] - 4,
        details: {
          avgDaily: Math.round(nextMonth / 30),
          peak: Math.round(nextMonth * 1.2),
          low: Math.round(nextMonth * 0.8),
          variance: "±15%",
          factors: ["Season", "Irrigation", "Tourism"],
        },
      },
    ];
  }, [rows, modelType]);

  /* ================= UI ================= */

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {forecasts.map((f, i) => {
        const Icon = f.icon;
        const TrendIcon = f.trend === "up" ? TrendingUp : TrendingDown;

        return (
          <div
            key={i}
            className="relative h-[260px] cursor-pointer"
            onClick={() => setFlippedCard(flippedCard === i ? null : i)}
          >
            <Card className="p-6 h-full shadow-md">
              <div className="flex justify-between mb-4">
                <Icon className="w-6 h-6 text-blue-600" />
                <TrendIcon className="w-4 h-4 text-green-600" />
              </div>

              <h4 className="text-sm text-gray-500">{f.title}</h4>
              <div className="text-3xl font-bold">
                {typeof f.value === "number"
                  ? f.value.toLocaleString()
                  : f.value}{" "}
                <span className="text-sm">{f.unit}</span>
              </div>

              <div className="mt-4 text-xs text-gray-500">
                Confidence ({modelType.toUpperCase()}): {f.confidence}%
              </div>

              <div className="mt-2 w-full bg-gray-200 h-2 rounded">
                <div
                  className="bg-blue-600 h-2 rounded"
                  style={{ width: `${f.confidence}%` }}
                />
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
