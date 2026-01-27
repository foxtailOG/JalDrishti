import { UsageDistributionPie } from "../components/UsageDistributionPie";
import { WaterDemandBySectorPie } from "../components/WaterDemandBySectorPie";
import { ConsumptionRainfallDualChart } from "../components/ConsumptionRainfallDualChart";
import { AreaWiseConsumptionBar } from "../components/AreaWiseConsumptionBar";
import { SeasonalDemandBar } from "../components/SeasonalDemandBar";
import { UsageComparisonBar } from "../components/UsageComparisonBar";

export function AdvancedAnalyticsPage() {
  return (
    <div className="space-y-8">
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
