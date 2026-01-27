import { MapPin, Calendar, Brain } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

type TimeRange = "7D" | "30D" | "90D";
type ModelType = "rf" | "lstm" | "ensemble";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface DashboardFiltersProps {
  area: AreaType;
  timeRange: TimeRange;
  modelType: ModelType;
  onAreaChange: (area: AreaType) => void;
  onTimeRangeChange: (range: TimeRange) => void;
  onModelTypeChange: (model: ModelType) => void;
}

export function DashboardFilters({
  area,
  timeRange,
  modelType,
  onAreaChange,
  onTimeRangeChange,
  onModelTypeChange,
}: DashboardFiltersProps) {
  const areaLabels: Record<AreaType, string> = {
    central: "Central District",
    north: "North District",
    south: "South District",
    east: "East District",
    west: "West District",
  };

  const modelLabels: Record<ModelType, string> = {
    rf: "Random Forest",
    lstm: "LSTM Neural Network",
    ensemble: "Ensemble Model",
  };

  return (
    <Card className="p-6 shadow-md">
      <div className="flex flex-wrap items-center gap-4">
        {/* Area Selector */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <MapPin className="w-4 h-4 text-gray-500" />
          <Select value={area} onValueChange={(value: string) => onAreaChange(value as AreaType)}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Select Area" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="central">Central District</SelectItem>
              <SelectItem value="north">North District</SelectItem>
              <SelectItem value="south">South District</SelectItem>
              <SelectItem value="east">East District</SelectItem>
              <SelectItem value="west">West District</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Time Range Filter */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Calendar className="w-4 h-4 text-gray-500" />
          <div className="flex gap-2 w-full">
            <button
              onClick={() => onTimeRangeChange("7D")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === "7D"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              7D
            </button>
            <button
              onClick={() => onTimeRangeChange("30D")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === "30D"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              30D
            </button>
            <button
              onClick={() => onTimeRangeChange("90D")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === "90D"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              90D
            </button>
          </div>
        </div>

        {/* Model Type Filter */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Brain className="w-4 h-4 text-gray-500" />
          <Select value={modelType} onValueChange={(value: string) => onModelTypeChange(value as ModelType)}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Select Model" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rf">
                <div className="flex items-center gap-2">
                  <span>Random Forest</span>
                  <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge>
                </div>
              </SelectItem>
              <SelectItem value="lstm">
                <div className="flex items-center gap-2">
                  <span>LSTM Neural Network</span>
                </div>
              </SelectItem>
              <SelectItem value="ensemble">
                <div className="flex items-center gap-2">
                  <span>Ensemble Model</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active Filters Display */}
        <div className="flex items-center gap-2 ml-auto">
          <Badge className="bg-blue-50 text-blue-700 px-3 py-1">
            {areaLabels[area]}
          </Badge>
          <Badge className="bg-teal-50 text-teal-700 px-3 py-1">
            {modelLabels[modelType]}
          </Badge>
        </div>
      </div>
    </Card>
  );
}