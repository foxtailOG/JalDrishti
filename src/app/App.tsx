import { DashboardSidebar } from "../app/components/DashboardSidebar";
import { DashboardHeader } from "../app/components/DashboardHeader";
import { DashboardFilters } from "../app/components/DashboardFilters";
import { WaterConsumptionChart } from "../app/components/WaterConsumptionChart";
import { RainfallChart } from "../app/components/RainfallChart";
import { DroughtRiskIndicator } from "../app/components/DroughtRiskIndicator";
import { ForecastCards } from "../app/components/ForecastCards";
import { useState } from "react";

type TimeRange = "7D" | "30D" | "90D";
type ModelType = "rf" | "lstm" | "ensemble";
type AreaType = "central" | "north" | "south" | "east" | "west";
type ActiveView = "dashboard" | "demand" | "analytics" | "forecasts" | "alerts" | "reports" | "settings";

export default function App() {
  const [area, setArea] = useState<AreaType>("central");
  const [timeRange, setTimeRange] = useState<TimeRange>("7D");
  const [modelType, setModelType] = useState<ModelType>("rf");
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <DashboardSidebar activeView={activeView} onViewChange={setActiveView} />

      {/* Main Content Area */}
      <div className="ml-64">
        {/* Header */}
        <DashboardHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        {/* Dashboard Content */}
        <main className="pt-16 p-8">
          <div className="max-w-[1600px] mx-auto space-y-6">
            {/* Page Title */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {activeView === "dashboard" && "Water Demand Forecasting Dashboard"}
                {activeView === "demand" && "Water Demand Analysis"}
                {activeView === "analytics" && "Advanced Analytics"}
                {activeView === "forecasts" && "Forecast Models"}
                {activeView === "alerts" && "System Alerts"}
                {activeView === "reports" && "Reports & Exports"}
                {activeView === "settings" && "System Settings"}
              </h1>
              <p className="text-gray-600">
                {activeView === "dashboard" && "Real-time monitoring and predictive analytics for water resource management"}
                {activeView === "demand" && "Detailed water demand patterns and consumption analysis"}
                {activeView === "analytics" && "Deep dive into historical trends and predictions"}
                {activeView === "forecasts" && "Machine learning model performance and configurations"}
                {activeView === "alerts" && "Critical notifications and system warnings"}
                {activeView === "reports" && "Generate and download custom reports"}
                {activeView === "settings" && "Configure system parameters and preferences"}
              </p>
            </div>

            {activeView === "dashboard" && (
              <>
                {/* Filters */}
                <DashboardFilters 
                  area={area}
                  timeRange={timeRange}
                  modelType={modelType}
                  onAreaChange={setArea}
                  onTimeRangeChange={setTimeRange}
                  onModelTypeChange={setModelType}
                />

                {/* Forecast Summary Cards */}
                <ForecastCards modelType={modelType} area={area} />

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Water Consumption Chart - Takes 2 columns */}
                  <div className="lg:col-span-2">
                    <WaterConsumptionChart timeRange={timeRange} area={area} />
                  </div>

                  {/* Drought Risk Indicator - Takes 1 column */}
                  <div className="lg:col-span-1">
                    <DroughtRiskIndicator area={area} />
                  </div>
                </div>

                {/* Rainfall Chart - Full Width */}
                <div className="grid grid-cols-1">
                  <RainfallChart timeRange={timeRange} area={area} />
                </div>
              </>
            )}

            {activeView !== "dashboard" && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-500 text-lg">
                  {activeView.charAt(0).toUpperCase() + activeView.slice(1)} view content will be displayed here
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}