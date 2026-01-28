import { useState } from "react";

import { DashboardSidebar, DashboardHeader, DashboardFilters } from "../app/pages/DashboardPage";
import { DashboardPage } from "../app/pages/DashboardPage";
import { WaterDemandPage } from "../app/pages/WaterDemandPage";
import { ForecastingPage } from "../app/pages/ForecastingPage";
import { AdvancedAnalyticsPage } from "../app/pages/AdvancedAnalyticsPage";
import { AlertsPage } from "../app/pages/AlertsPage";
import { SettingsPage } from "../app/pages/SettingsPage";
import { SearchResults } from "../app/pages/SearchResults";

type TimeRange = "7D" | "30D" | "90D";
type ModelType = "rf" | "lstm" | "ensemble";
type AreaType = "central" | "north" | "south" | "east" | "west";
type ActiveView =
  | "dashboard"
  | "demand"
  | "analytics"
  | "forecasts"
  | "alerts"
  | "reports"
  | "settings";

export default function App() {
  const [area, setArea] = useState<AreaType>("central");
  const [timeRange, setTimeRange] = useState<TimeRange>("7D");
  const [modelType, setModelType] = useState<ModelType>("rf");
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 2) {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  };

  const handleBackFromSearch = () => {
    setShowSearchResults(false);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <DashboardSidebar activeView={activeView} onViewChange={setActiveView} />

      {/* Main Content */}
      <div className="flex-1 ml-64">
        <DashboardHeader
          searchQuery={searchQuery}
          onSearchChange={handleSearch}
        />

        <main className="pt-20 p-8">
          <div className="max-w-[1600px] mx-auto space-y-6">
            {showSearchResults ? (
              <SearchResults 
                searchQuery={searchQuery} 
                onBack={handleBackFromSearch}
              />
            ) : (
              <>
                {/* Page Heading */}
                <header className="mb-8">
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
                    {activeView === "dashboard" &&
                      "Real-time monitoring and predictive analytics for water resource management"}
                    {activeView === "demand" &&
                      "Detailed water demand patterns and consumption analysis"}
                    {activeView === "analytics" &&
                      "AI-driven weekly demand prediction and advanced insights"}
                    {activeView === "forecasts" &&
                      "Machine learning model performance and configurations"}
                    {activeView === "alerts" &&
                      "Critical notifications and system warnings"}
                    {activeView === "reports" &&
                      "Generate and download custom reports"}
                    {activeView === "settings" &&
                      "Configure system parameters and preferences"}
                  </p>
                </header>

            {/* DASHBOARD VIEW */}
            {activeView === "dashboard" && (
              <>
                <DashboardFilters
                  area={area}
                  timeRange={timeRange}
                  modelType={modelType}
                  onAreaChange={setArea}
                  onTimeRangeChange={setTimeRange}
                  onModelTypeChange={setModelType}
                />
                <DashboardPage
                  area={area}
                  timeRange={timeRange}
                  modelType={modelType}
                />
              </>
            )}

            {/* ALERTS */}
            {activeView === "alerts" && <AlertsPage />}

            {/* WATER DEMAND ANALYSIS */}
            {activeView === "demand" && (
              <WaterDemandPage
                area={area}
                timeRange={timeRange}
                modelType={modelType}
              />
            )}

            {/* FORECAST MODELS */}
            {activeView === "forecasts" && (
              <ForecastingPage modelType={modelType} />
            )}

            {/* ADVANCED ANALYTICS */}
            {activeView === "analytics" && (
              <AdvancedAnalyticsPage />
            )}

            {/* SETTINGS */}
            {activeView === "settings" && <SettingsPage />}

                {/* PLACEHOLDER FOR OTHER VIEWS */}
                {["reports"].includes(activeView) && (
                  <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <p className="text-gray-500 text-lg">
                      {activeView.charAt(0).toUpperCase() + activeView.slice(1)} view content will be displayed here.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
