import { UsageDistributionPie } from "../components/UsageDistributionPie";
import { WaterDemandBySectorPie } from "../components/WaterDemandBySectorPie";
import { ConsumptionRainfallDualChart } from "../components/ConsumptionRainfallDualChart";
import { AreaWiseConsumptionBar } from "../components/AreaWiseConsumptionBar";
import { SeasonalDemandBar } from "../components/SeasonalDemandBar";
import { UsageComparisonBar } from "../components/UsageComparisonBar";

interface AdvancedAnalyticsPageProps {
  area: string;
  modelType: string;
}

export function AdvancedAnalyticsPage({ area, modelType }: AdvancedAnalyticsPageProps) {
  return (
    <div className="space-y-8">
      {/* Analytics Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900">
          Advanced Analytics - {area} Region ({modelType.toUpperCase()} Model)
        </h2>
      </div>

      {/* Pie Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UsageDistributionPie />
        <WaterDemandBySectorPie />
      </div>

      {/* Dual Axis */}
      <ConsumptionRainfallDualChart />

      {/* Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AreaWiseConsumptionBar />
        <SeasonalDemandBar />
        <UsageComparisonBar />
      </div>
    </div>
  );
}
