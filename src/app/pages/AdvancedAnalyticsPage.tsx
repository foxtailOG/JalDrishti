import { WeeklyPredictionCards } from "../components/ui/WeeklyPredictionCards";
import { WeeklyDemandTable } from "../components/ui/WeeklyDemandTable";
import { AnalyticsInsights } from "../components/ui/AnalyticsInsights";

interface Props {
  area: string;
  modelType: string;
}

export function AdvancedAnalyticsPage({ area, modelType }: Props) {
  return (
    <div className="space-y-8">
      {/* AI Prediction Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900">
          AI-Based Weekly Demand Prediction
        </h2>
        <p className="text-gray-600 mt-1">
          Predicted weekly water demand using{" "}
          <span className="font-semibold uppercase">{modelType}</span> model for{" "}
          <span className="capitalize">{area}</span> region.
        </p>
      </div>

      {/* Weekly Prediction Summary */}
      <WeeklyPredictionCards />

      {/* Detailed Prediction Table */}
      <WeeklyDemandTable />

      {/* Model Insights */}
      <AnalyticsInsights />
    </div>
  );
}
