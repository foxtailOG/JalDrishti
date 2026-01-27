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

/* ================= TYPES ================= */

export type TimeRange = "7D" | "30D" | "90D";
export type ModelType = "rf" | "lstm" | "ensemble";
export type AreaType = "central" | "north" | "south" | "east" | "west";

interface DashboardFiltersProps {
  area: AreaType;
  timeRange: TimeRange;
  modelType: ModelType;
  onAreaChange: (area: AreaType) => void;
  onTimeRangeChange: (range: TimeRange) => void;
  onModelTypeChange: (model: ModelType) => void;
}

/* ================= CONSTANTS ================= */

const AREA_OPTIONS: { value: AreaType; label: string }[] = [
  { value: "central", label: "Central Zone" },
  { value: "north", label: "North Zone" },
  { value: "south", label: "South Zone" },
  { value: "east", label: "East Zone" },
  { value: "west", label: "West Zone" },
];

const MODEL_OPTIONS: { value: ModelType; label: string }[] = [
  { value: "rf", label: "Random Forest" },
  { value: "lstm", label: "LSTM Neural Network" },
  { value: "ensemble", label: "Ensemble Model" },
];

const TIME_RANGES: TimeRange[] = ["7D", "30D", "90D"];

/* ================= COMPONENT ================= */

export function DashboardFilters({
  area,
  timeRange,
  modelType,
  onAreaChange,
  onTimeRangeChange,
  onModelTypeChange,
}: DashboardFiltersProps) {
  return (
    <Card className="p-6 shadow-md">
      <div className="flex flex-wrap items-center gap-4">
        {/* ================= AREA SELECT ================= */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <MapPin className="w-4 h-4 text-gray-500" />
          <Select value={area} onValueChange={(v) => onAreaChange(v as AreaType)}>
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Select Area" />
            </SelectTrigger>
            <SelectContent>
              {AREA_OPTIONS.map((a) => (
                <SelectItem key={a.value} value={a.value}>
                  {a.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* ================= TIME RANGE ================= */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Calendar className="w-4 h-4 text-gray-500" />
          <div className="flex gap-2 w-full">
            {TIME_RANGES.map((range) => (
              <button
                key={range}
                onClick={() => onTimeRangeChange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* ================= MODEL SELECT ================= */}
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Brain className="w-4 h-4 text-gray-500" />
          <Select
            value={modelType}
            onValueChange={(v) => onModelTypeChange(v as ModelType)}
          >
            <SelectTrigger className="w-full bg-white">
              <SelectValue placeholder="Select Model" />
            </SelectTrigger>
            <SelectContent>
              {MODEL_OPTIONS.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  <div className="flex items-center gap-2">
                    <span>{m.label}</span>
                    {m.value === "rf" && (
                      <Badge className="bg-green-100 text-green-700 text-xs">
                        Active
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* ================= ACTIVE FILTERS ================= */}
        <div className="flex items-center gap-2 ml-auto">
          <Badge className="bg-blue-50 text-blue-700 px-3 py-1">
            {AREA_OPTIONS.find((a) => a.value === area)?.label}
          </Badge>
          <Badge className="bg-teal-50 text-teal-700 px-3 py-1">
            {MODEL_OPTIONS.find((m) => m.value === modelType)?.label}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
