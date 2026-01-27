import { Card } from "../components/ui/card";
import { TrendingUp, TrendingDown, Calendar, CloudRain, RotateCcw, Activity, Target, Zap } from "lucide-react";
import { useMemo, useState } from "react";

type ModelType = "rf" | "lstm" | "ensemble";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface ForecastCardsProps {
  modelType: ModelType;
  area: AreaType;
}

export function ForecastCards({ modelType, area }: ForecastCardsProps) {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  const forecasts = useMemo(() => {
    const modelMultipliers: Record<ModelType, number> = {
      rf: 1.0,
      lstm: 1.05,
      ensemble: 1.02,
    };

    const areaMultipliers: Record<AreaType, number> = {
      central: 1.2,
      north: 0.9,
      south: 1.0,
      east: 1.1,
      west: 0.85,
    };

    const multiplier = modelMultipliers[modelType] * areaMultipliers[area];

    const modelConfidence: Record<ModelType, number> = {
      rf: 92,
      lstm: 89,
      ensemble: 94,
    };

    return [
      {
        title: "Next Week",
        value: Math.round(2350 * multiplier).toString(),
        unit: "ML",
        change: "+8%",
        trend: "up" as const,
        icon: Calendar,
        description: "Increased demand expected",
        color: "blue" as const,
        confidence: modelConfidence[modelType],
        details: {
          avgDaily: Math.round(335 * multiplier),
          peak: Math.round(420 * multiplier),
          low: Math.round(280 * multiplier),
          variance: "±12%",
          factors: ["Temperature increase", "Weekend events", "Industrial activity"],
        },
      },
      {
        title: "Next Month",
        value: Math.round(9820 * multiplier).toString(),
        unit: "ML",
        change: "-3%",
        trend: "down" as const,
        icon: CloudRain,
        description: "Seasonal decrease",
        color: "teal" as const,
        confidence: modelConfidence[modelType] - 2,
        details: {
          avgDaily: Math.round(327 * multiplier),
          peak: Math.round(395 * multiplier),
          low: Math.round(265 * multiplier),
          variance: "±9%",
          factors: ["Expected rainfall", "Lower temperatures", "Reduced irrigation"],
        },
      },
      {
        title: "Seasonal Trend",
        value: "Summer",
        unit: "Peak",
        change: "+15%",
        trend: "up" as const,
        icon: TrendingUp,
        description: "High consumption period",
        color: "orange" as const,
        confidence: modelConfidence[modelType] - 5,
        details: {
          avgDaily: Math.round(385 * multiplier),
          peak: Math.round(510 * multiplier),
          low: Math.round(320 * multiplier),
          variance: "±18%",
          factors: ["High temperatures", "Tourism increase", "Agricultural demand"],
        },
      },
    ];
  }, [modelType, area]);

  const getColorClasses = (color: string) => {
    if (color === "blue") return {
      bg: "bg-blue-50",
      iconBg: "bg-blue-500",
      text: "text-blue-600"
    };
    if (color === "teal") return {
      bg: "bg-teal-50",
      iconBg: "bg-teal-500",
      text: "text-teal-600"
    };
    return {
      bg: "bg-orange-50",
      iconBg: "bg-orange-500",
      text: "text-orange-600"
    };
  };

  const modelLabels: Record<ModelType, string> = {
    rf: "Random Forest",
    lstm: "LSTM Neural",
    ensemble: "Ensemble",
  };

  const handleCardClick = (index: number) => {
    setFlippedCard(flippedCard === index ? null : index);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {forecasts.map((forecast, index) => {
        const colors = getColorClasses(forecast.color);
        const TrendIcon = forecast.trend === "up" ? TrendingUp : TrendingDown;
        const Icon = forecast.icon;
        const isFlipped = flippedCard === index;

        return (
          <div
            key={index}
            className="relative h-[280px] cursor-pointer"
            style={{ perspective: "1000px" }}
            onClick={() => handleCardClick(index)}
          >
            <div
              className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                isFlipped ? "rotate-y-180" : ""
              }`}
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* Front of Card */}
              <Card
                className="absolute inset-0 p-6 shadow-md hover:shadow-lg transition-shadow backface-hidden"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 ${colors.iconBg} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 ${colors.bg} ${colors.text} rounded-md text-xs font-medium`}>
                    <TrendIcon className="w-3 h-3" />
                    <span>{forecast.change}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm text-gray-500 mb-1">{forecast.title}</h4>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-bold text-gray-900">{forecast.value}</span>
                    <span className="text-sm text-gray-500">{forecast.unit}</span>
                  </div>
                  <p className="text-sm text-gray-600">{forecast.description}</p>
                </div>

                {/* Mini progress indicator */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>Confidence ({modelLabels[modelType]})</span>
                    <span>{forecast.confidence}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${colors.iconBg} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${forecast.confidence}%` }}
                    ></div>
                  </div>
                </div>

                {/* Click hint */}
                <div className="absolute bottom-2 right-2 text-xs text-gray-400 flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" />
                  <span>Click for details</span>
                </div>
              </Card>

              {/* Back of Card */}
              <Card
                className="absolute inset-0 p-4 shadow-md backface-hidden overflow-hidden"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-bold text-base text-gray-900">{forecast.title} Details</h4>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <RotateCcw className="w-3 h-3 text-gray-600" />
                  </button>
                </div>

                {/* Detailed Stats */}
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Activity className={`w-3.5 h-3.5 ${colors.text}`} />
                      <span className="text-xs text-gray-600">Avg Daily</span>
                    </div>
                    <span className="font-bold text-sm text-gray-900">{forecast.details.avgDaily} ML</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className={`w-3.5 h-3.5 ${colors.text}`} />
                      <span className="text-xs text-gray-600">Peak Day</span>
                    </div>
                    <span className="font-bold text-sm text-gray-900">{forecast.details.peak} ML</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <TrendingDown className={`w-3.5 h-3.5 ${colors.text}`} />
                      <span className="text-xs text-gray-600">Low Day</span>
                    </div>
                    <span className="font-bold text-sm text-gray-900">{forecast.details.low} ML</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Target className={`w-3.5 h-3.5 ${colors.text}`} />
                      <span className="text-xs text-gray-600">Variance</span>
                    </div>
                    <span className="font-bold text-sm text-gray-900">{forecast.details.variance}</span>
                  </div>
                </div>

                {/* Key Factors */}
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Zap className={`w-3.5 h-3.5 ${colors.text}`} />
                    <span className="text-xs font-medium text-gray-600">Key Factors</span>
                  </div>
                  <ul className="space-y-0.5">
                    {forecast.details.factors.map((factor, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-center gap-1.5">
                        <div className={`w-1 h-1 rounded-full ${colors.iconBg} flex-shrink-0`}></div>
                        <span className="line-clamp-1">{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          </div>
        );
      })}
    </div>
  );
}