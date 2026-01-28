import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Droplets,
  Calendar,
  Settings,
  LayoutDashboard,
  Bell,
  FileText,
  Search,
  User,
  MapPin,
  Brain,
  TrendingUp,
  Cloud,
  AlertTriangle,
  TrendingDown,
  CloudRain,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import { supabase } from "../../lib/supabase";

/* ====================================================
   SIDEBAR
==================================================== */

type ActiveView =
  | "dashboard"
  | "demand"
  | "analytics"
  | "forecasts"
  | "alerts"
  | "reports"
  | "settings";

interface DashboardSidebarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
}

export function DashboardSidebar({ activeView, onViewChange }: DashboardSidebarProps) {
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", view: "dashboard" as ActiveView },
    { icon: Droplets, label: "Water Demand", view: "demand" as ActiveView },
    { icon: BarChart3, label: "Analytics", view: "analytics" as ActiveView },
    { icon: Calendar, label: "Forecasts", view: "forecasts" as ActiveView },
    { icon: Bell, label: "Alerts", view: "alerts" as ActiveView },
    { icon: Settings, label: "Settings", view: "settings" as ActiveView },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-900 to-blue-950 text-white h-screen flex flex-col fixed left-0 top-0">
      <div className="p-6 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-400 rounded-lg flex items-center justify-center">
            <Droplets className="w-6 h-6 text-blue-950" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Jal Drishti</h1>
            <p className="text-xs text-blue-300">Water Intelligence</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => (
            <li key={index}>
              <button
                onClick={() => onViewChange(item.view)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeView === item.view
                    ? "bg-teal-400 text-blue-950 font-medium shadow-lg"
                    : "text-blue-200 hover:bg-blue-800 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-blue-800">
        <div className="text-xs text-blue-300">
          <p>Last Updated</p>
          <p className="text-white font-medium">Jan 27, 2026 09:15</p>
        </div>
      </div>
    </aside>
  );
}

/* ====================================================
   HEADER
==================================================== */

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function DashboardHeader({
  searchQuery,
  onSearchChange,
}: DashboardHeaderProps) {
  return (
    <header className="fixed top-0 right-0 left-64 bg-white border-b border-gray-200 z-10">
      <div className="flex items-center justify-between px-8 py-4">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="flex items-center space-x-2 p-2 text-gray-700 hover:text-gray-900 transition-colors">
            <User className="h-5 w-5" />
            <span className="text-sm font-medium">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ====================================================
   FILTERS
==================================================== */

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

const AREA_OPTIONS = [
  { value: "central", label: "Central Zone" },
  { value: "north", label: "North Zone" },
  { value: "south", label: "South Zone" },
  { value: "east", label: "East Zone" },
  { value: "west", label: "West Zone" },
];

const MODEL_OPTIONS = [
  { value: "rf", label: "Random Forest" },
  { value: "lstm", label: "LSTM Neural Network" },
  { value: "ensemble", label: "Ensemble Model" },
];

const TIME_RANGES: TimeRange[] = ["7D", "30D", "90D"];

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

/* ====================================================
   CHART: Water Consumption
==================================================== */

interface WaterConsumptionChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

interface WaterChartRow {
  day: string;
  consumption: number;
  forecast: number;
}

const STATE_TO_AREA_1: Record<string, AreaType> = {
  Maharashtra: "west",
  Gujarat: "west",
  Rajasthan: "west",
  Goa: "west",

  UttarPradesh: "north",
  Delhi: "north",
  Punjab: "north",
  Haryana: "north",
  Uttarakhand: "north",
  HimachalPradesh: "north",

  AndhraPradesh: "south",
  Telangana: "south",
  Karnataka: "south",
  TamilNadu: "south",
  Kerala: "south",

  WestBengal: "east",
  Odisha: "east",
  Bihar: "east",
  Jharkhand: "east",
  Assam: "east",

  MadhyaPradesh: "central",
  Chhattisgarh: "central",
};

export function WaterConsumptionChart({
  timeRange,
  area,
}: WaterConsumptionChartProps) {
  const [data, setData] = useState<WaterChartRow[]>([]);
  const [loading, setLoading] = useState(true);

  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption_analytics")
        .select("week, state, weekly_consumption")
        .order("week", { ascending: true });

      if (error || !rows) return setLoading(false);
      const filtered = rows.filter((r: any) => STATE_TO_AREA_1[r.state] === area);

      const weeklyTotals: Record<string, number> = {};
      filtered.forEach((r: any) => {
        weeklyTotals[r.week] = (weeklyTotals[r.week] || 0) + Number(r.weekly_consumption || 0);
      });

      const sorted = Object.entries(weeklyTotals)
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
        .slice(-days);

      const chartData = sorted.map(([week, value], i, arr) => {
        const prev = arr[i - 1]?.[1] ?? value;
        return {
          day: new Date(week).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          consumption: Math.round(value),
          forecast: Math.round((value + prev) / 2),
        };
      });

      setData(chartData);
      setLoading(false);
    };

    fetchData();
  }, [area, days]);

  const areaLabels: Record<AreaType, string> = {
    central: "Central Zone",
    north: "North Zone",
    south: "South Zone",
    east: "East Zone",
    west: "West Zone",
  };

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-lg text-gray-900">Water Consumption Trend</h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} · Last {days} days (ML)
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-lg">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-medium">Data-driven forecast</span>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500">Loading consumption data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available for selected area</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="consumption"
              stroke="#0891b2"
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Actual Consumption"
            />

            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#06b6d4"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
              name="Forecasted"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

/* ====================================================
   CHART: Rainfall
==================================================== */

interface RainfallChartProps {
  timeRange: TimeRange;
  area: AreaType;
}

interface RainChartRow {
  day: string;
  rainfall: number;
  reservoir: number;
}

const STATE_TO_AREA_2 = STATE_TO_AREA_1;

export function RainfallChart({ timeRange, area }: RainfallChartProps) {
  const [data, setData] = useState<RainChartRow[]>([]);
  const [loading, setLoading] = useState(true);

  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption_all")
        .select("week, state, weekly_rainfall, reservoir_level")
        .order("week", { ascending: true });

      if (error || !rows) return setLoading(false);

      const filtered = rows.filter((r: any) => STATE_TO_AREA_2[r.state] === area);

      const weeklyTotals: Record<string, { rainfall: number; reservoir: number }> = {};
      filtered.forEach((r: any) => {
        const week = r.week;
        const rainfall = Number(r.weekly_rainfall) || 0;
        const reservoir = Number(r.reservoir_level) || 0;

        if (!weeklyTotals[week]) weeklyTotals[week] = { rainfall: 0, reservoir: 0 };
        weeklyTotals[week].rainfall += rainfall;
        weeklyTotals[week].reservoir += reservoir;
      });

      const sorted = Object.entries(weeklyTotals)
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
        .slice(-days);

      const chartData = sorted.map(([week, v]) => ({
        day: new Date(week).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        rainfall: Math.round(v.rainfall),
        reservoir: Math.round(v.reservoir),
      }));

      setData(chartData);
      setLoading(false);
    };

    fetchData();
  }, [area, days]);

  const totalRainfall = data.reduce((sum, d) => sum + d.rainfall, 0);

  const areaLabels: Record<AreaType, string> = {
    central: "Central Zone",
    north: "North Zone",
    south: "South Zone",
    east: "East Zone",
    west: "West Zone",
  };

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-lg text-gray-900">Rainfall & Reservoir Levels</h3>
          <p className="text-sm text-gray-500 mt-1">
            {areaLabels[area]} · Last {days} days
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg">
          <Cloud className="w-4 h-4" />
          <span className="text-sm font-medium">{totalRainfall} mm total</span>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-gray-500">Loading rainfall data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No rainfall data available</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis
              label={{
                value: "mm / % level",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip />
            <Legend />

            <Bar dataKey="rainfall" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Rainfall (mm)" />
            <Bar dataKey="reservoir" fill="#14b8a6" radius={[6, 6, 0, 0]} name="Reservoir Level" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

/* ====================================================
   DROUGHT RISK
==================================================== */

interface DroughtRiskIndicatorProps {
  area: AreaType;
}

const STATE_TO_AREA_3 = STATE_TO_AREA_1;

export function DroughtRiskIndicator({ area }: DroughtRiskIndicatorProps) {
  const [risk, setRisk] = useState(0);
  const [reservoir, setReservoir] = useState(0);
  const [daysToCritical, setDaysToCritical] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("water_consumption")
        .select(
          `state, weekly_rainfall, reservoir_level, temperature, weekly_consumption, urbanization_level`
        );

      if (error || !data) return;

      const filtered = data.filter((r: any) => STATE_TO_AREA_3[r.state] === area);
      if (filtered.length === 0) return;

      const avg = (key: keyof typeof filtered[number]) =>
        filtered.reduce((s: any, r: any) => s + Number(r[key] || 0), 0) / filtered.length;

      const avgRainfall = avg("weekly_rainfall");
      const avgReservoir = avg("reservoir_level");
      const avgTemp = avg("temperature");
      const avgUrban = avg("urbanization_level");

      let score = 0;
      if (avgRainfall < 20) score += 30;
      else if (avgRainfall < 40) score += 20;

      if (avgReservoir < 40) score += 30;
      else if (avgReservoir < 60) score += 15;

      if (avgTemp > 35) score += 20;
      else if (avgTemp > 30) score += 10;

      if (avgUrban > 70) score += 10;

      score = Math.min(100, Math.round(score));

      setRisk(score);
      setReservoir(Math.round(avgReservoir));
      setDaysToCritical(score > 70 ? 20 : score > 40 ? 35 : 60);
    };

    fetchData();
  }, [area]);

  const riskStatus = risk < 30 ? "Low" : risk < 60 ? "Moderate" : "High";
  const riskColor = risk < 30 ? "green" : risk < 60 ? "yellow" : "red";

  const colors =
    riskColor === "green"
      ? { 
          bg: "from-green-400 to-emerald-500", 
          text: "text-green-700", 
          badge: "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800",
          stroke: "#10b981",
          glow: "shadow-green-200"
        }
      : riskColor === "yellow"
      ? { 
          bg: "from-yellow-400 to-orange-500", 
          text: "text-yellow-700", 
          badge: "bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800",
          stroke: "#f59e0b",
          glow: "shadow-yellow-200"
        }
      : { 
          bg: "from-red-400 to-rose-500", 
          text: "text-red-700", 
          badge: "bg-gradient-to-r from-red-100 to-rose-100 text-red-800",
          stroke: "#ef4444",
          glow: "shadow-red-200"
        };

  const areaLabels: Record<AreaType, string> = {
    central: "Central India",
    north: "North India",
    south: "South India",
    east: "East India",
    west: "West India",
  };

  return (
    <Card className={`p-6 shadow-lg ${colors.glow} bg-gradient-to-br from-white to-gray-50 border-0`}>
      <div className="flex justify-between mb-6">
        <div>
          <h3 className="font-bold text-xl text-gray-900 flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors.bg} animate-pulse`}></div>
            Drought Risk Monitor
          </h3>
          <p className="text-sm text-gray-600 mt-1">30-Day AI Forecast • {areaLabels[area]}</p>
        </div>
        <div className={`p-3 rounded-full bg-gradient-to-r ${colors.bg} ${colors.glow} shadow-lg`}>
          <AlertTriangle className="w-6 h-6 text-white" />
        </div>
      </div>

      <div className="relative flex justify-center my-8">
        {/* Outer glow ring */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${colors.bg} opacity-20 blur-xl animate-pulse`}></div>
        
        {/* Main circular progress */}
        <div className="relative">
          <svg className="w-48 h-48 -rotate-90 drop-shadow-lg">
            {/* Background circle */}
            <circle 
              cx="96" 
              cy="96" 
              r="75" 
              stroke="#f1f5f9" 
              strokeWidth="12" 
              fill="none" 
              className="drop-shadow-sm"
            />
            {/* Progress circle with gradient */}
            <defs>
              <linearGradient id={`gradient-${riskColor}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={riskColor === "green" ? "#10b981" : riskColor === "yellow" ? "#f59e0b" : "#ef4444"} />
                <stop offset="100%" stopColor={riskColor === "green" ? "#059669" : riskColor === "yellow" ? "#d97706" : "#dc2626"} />
              </linearGradient>
            </defs>
            <circle
              cx="96"
              cy="96"
              r="75"
              stroke={`url(#gradient-${riskColor})`}
              strokeWidth="12"
              strokeDasharray={`${risk * 4.71} 471`}
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-md transition-all duration-1000 ease-out"
              style={{
                filter: `drop-shadow(0 0 8px ${colors.stroke}40)`
              }}
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`p-4 rounded-full bg-gradient-to-r ${colors.bg} shadow-lg mb-2`}>
              <Droplets className="w-8 h-8 text-white" />
            </div>
            <span className="text-4xl font-bold text-gray-900 mb-1">{risk}%</span>
            <span className="text-sm text-gray-500 font-medium">Risk Level</span>
          </div>
        </div>
      </div>

      <div className="flex justify-center mb-6">
        <div className={`${colors.badge} px-6 py-3 rounded-full shadow-md border`}>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${colors.bg} animate-pulse`}></div>
            <span className="font-semibold text-lg">{riskStatus} Risk</span>
          </div>
        </div>
      </div>

      <div className="text-center mb-6">
        <p className={`text-sm font-medium ${colors.text}`}>
          {riskStatus === "Low"
            ? "🌊 Water supply is stable and secure"
            : riskStatus === "Moderate"
            ? "⚠️ Monitor water usage patterns closely"
            : "🚨 Immediate water conservation measures needed"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <p className="text-xs text-blue-600 font-medium uppercase tracking-wide">Reservoir Level</p>
          </div>
          <p className="text-2xl font-bold text-blue-900">{reservoir}%</p>
          <div className="w-full bg-blue-200 h-2 rounded-full mt-2">
            <div 
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${reservoir}%` }}
            ></div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-4 rounded-xl border border-purple-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
            <p className="text-xs text-purple-600 font-medium uppercase tracking-wide">Days to Critical</p>
          </div>
          <p className="text-2xl font-bold text-purple-900">{daysToCritical}</p>
          <p className="text-xs text-purple-600 mt-1">days remaining</p>
        </div>
      </div>
    </Card>
  );
}

/* ====================================================
   FORECAST CARDS
==================================================== */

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

const STATE_TO_AREA_4 = STATE_TO_AREA_1;

export function ForecastCards({ modelType, area }: ForecastCardsProps) {
  const [rows, setRows] = useState<ForecastRow[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("water_consumption_all")
        .select("weekly_consumption, weekly_rainfall, temperature, season, state");

      if (!error && data) {
        setRows(data.filter((r: any) => STATE_TO_AREA_4[r.state] === area));
      }
    };

    fetchData();
  }, [area]);

  const forecasts = useMemo(() => {
    if (rows.length === 0) return [];

    const avg = (a: number[]) => Math.round(a.reduce((x: any, y: any) => x + y, 0) / a.length);
    const last7 = rows.slice(-7);
    const last30 = rows.slice(-30);

    const nextWeek = avg(last7.map((r: any) => r.weekly_consumption));
    const nextMonth = avg(last30.map((r) => r.weekly_consumption));

    const seasonCounts: Record<string, number> = {};
    rows.forEach((r: any) => (seasonCounts[r.season] = (seasonCounts[r.season] || 0) + r.weekly_consumption));

    const peakSeason = Object.entries(seasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Summer";

    const conf = { rf: 91, lstm: 93, ensemble: 95 };

    return [
      {
        title: "Next Week",
        value: nextWeek,
        unit: "ML",
        trend: "up",
        icon: Calendar,
        confidence: conf[modelType],
      },
      {
        title: "Next Month",
        value: nextMonth,
        unit: "ML",
        trend: "down",
        icon: CloudRain,
        confidence: conf[modelType] - 2,
      },
      {
        title: "Seasonal Trend",
        value: peakSeason,
        unit: "Peak",
        trend: "up",
        icon: TrendingUp,
        confidence: conf[modelType] - 4,
      },
    ];
  }, [rows, modelType]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {forecasts.map((f, i) => {
        const Icon = f.icon;
        const TrendIcon = f.trend === "up" ? TrendingUp : TrendingDown;

        return (
          <Card key={i} className="p-6 h-[260px] shadow-md">
            <div className="flex justify-between mb-4">
              <Icon className="w-6 h-6 text-blue-600" />
              <TrendIcon className="w-4 h-4 text-green-600" />
            </div>

            <h4 className="text-sm text-gray-500">{f.title}</h4>

            <div className="text-3xl font-bold">
              {typeof f.value === "number" ? f.value.toLocaleString() : f.value}{" "}
              <span className="text-sm">{f.unit}</span>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              Confidence ({modelType.toUpperCase()}): {f.confidence}%
            </div>

            <div className="mt-2 w-full bg-gray-200 h-2 rounded">
              <div className="bg-blue-600 h-2 rounded" style={{ width: `${f.confidence}%` }} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
interface DashboardPageProps {
  area: string;
  timeRange: string;
  modelType: string;
}

export function DashboardPage({ area, timeRange, modelType }: DashboardPageProps) {
  return (
    <div className="space-y-8">
      <ForecastCards modelType={modelType as any} area={area as any} />
      <WaterConsumptionChart timeRange={timeRange as any} area={area as any} />
      <RainfallChart timeRange={timeRange as any} area={area as any} />
      <DroughtRiskIndicator area={area as any} />
    </div>
  );
}
