
import { TotalIndiaDemandCard } from "../components/ui/TotalIndiaDemandCard";
import { WaterDemandKPIs } from "../components/ui/WaterDemandKPIs";
import { DemandTrendCard } from "../components/DemandTrendCard";
import { ZoneWiseDemand } from "../components/ZoneWiseDemand";
import { DemandInsightsPanel } from "../components/DemandInsightsPanel";
import { StateWiseDemandTable } from "../components/StateWiseDemandTable";

interface Props {
  area: any;
  timeRange: any;
  modelType: any;
}

export function WaterDemandPage({ area, timeRange }: Props) {
  return (
    <div className="space-y-8">
      {/* 🇮🇳 India Total Demand */}
      <TotalIndiaDemandCard />

      {/* KPI Cards */}
      <WaterDemandKPIs area={area} />

      {/* Trend */}
      <DemandTrendCard area={area} timeRange={timeRange} />

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ZoneWiseDemand />
        <DemandInsightsPanel />
      </div>

      {/* 📊 State-wise Demand */}
      <StateWiseDemandTable />
    </div>
  );
}
