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
  const [insights, setInsights] = useState<any>(null);

  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const { data: rows, error } = await supabase
          .from("water_consumption_all")
          .select("week, state, weekly_consumption, temperature, weekly_rainfall")
          .order("week", { ascending: true });

        if (error || !rows) {
          setLoading(false);
          return;
        }
        
        const filtered = rows.filter((r: any) => STATE_TO_AREA_1[r.state] === area);

        const weeklyTotals: Record<string, { consumption: number; temp: number; rainfall: number; count: number }> = {};
        filtered.forEach((r: any) => {
          const week = r.week;
          const consumption = Number(r.weekly_consumption || 0);
          const temp = Number(r.temperature || 0);
          const rainfall = Number(r.weekly_rainfall || 0);

          if (!weeklyTotals[week]) weeklyTotals[week] = { consumption: 0, temp: 0, rainfall: 0, count: 0 };
          weeklyTotals[week].consumption += consumption;
          weeklyTotals[week].temp += temp;
          weeklyTotals[week].rainfall += rainfall;
          weeklyTotals[week].count += 1;
        });

        const sorted = Object.entries(weeklyTotals)
          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
          .slice(-days);

        const chartData = sorted.map(([week, v], i, arr) => {
          const avgConsumption = Math.round(v.consumption / v.count);
          const avgTemp = Math.round(v.temp / v.count);
          const avgRainfall = Math.round(v.rainfall / v.count);
          
          // Simple forecast based on trend and temperature
          const prev = arr[i - 1]?.[1];
          const trend = prev ? (avgConsumption - Math.round(prev.consumption / prev.count)) : 0;
          const tempFactor = avgTemp > 35 ? 1.1 : avgTemp > 30 ? 1.05 : 1;
          const forecast = Math.round(avgConsumption * tempFactor + trend * 0.5);
          
          return {
            day: new Date(week).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
            consumption: avgConsumption,
            forecast: Math.max(0, forecast),
            temperature: avgTemp,
            rainfall: avgRainfall
          };
        });

        // Calculate insights
        const totalConsumption = chartData.reduce((sum, d) => sum + d.consumption, 0);
        const avgConsumption = Math.round(totalConsumption / chartData.length);
        const maxConsumption = Math.max(...chartData.map(d => d.consumption));
        const minConsumption = Math.min(...chartData.map(d => d.consumption));
        const trend = chartData.length > 1 ? 
          ((chartData[chartData.length - 1].consumption - chartData[0].consumption) / chartData[0].consumption * 100) : 0;
        
        setInsights({
          total: totalConsumption,
          average: avgConsumption,
          peak: maxConsumption,
          lowest: minConsumption,
          trend: Math.round(trend * 10) / 10,
          efficiency: avgConsumption < 1000 ? "High" : avgConsumption < 2000 ? "Moderate" : "Low"
        });

        setData(chartData);
      } catch (error) {
        console.error('Water consumption data fetch error:', error);
      } finally {
        setLoading(false);
      }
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

  if (loading) {
    return (
      <Card className="p-8 shadow-2xl bg-gradient-to-br from-white to-blue-50">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="h-80 bg-gray-200 rounded-xl mb-6"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden shadow-2xl bg-gradient-to-br from-white via-slate-50 to-blue-50 border-0">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-blue-200/20 to-cyan-200/20 rounded-full -translate-y-24 translate-x-24"></div>
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-gradient-to-tr from-teal-200/20 to-blue-200/20 rounded-full translate-y-18 -translate-x-18"></div>
      
      <div className="relative z-10 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-3 mb-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse shadow-lg"></div>
              💧 Water Consumption Analytics
            </h3>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">AI-Enhanced</span>
              {areaLabels[area]} • Last {days} days • ML (Million Liters)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 shadow-xl transform hover:scale-105 transition-transform duration-300">
              <TrendingUp className="w-6 h-6 text-white drop-shadow-sm" />
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Trend Analysis</div>
              <div className={`text-sm font-bold ${
                insights?.trend > 0 ? 'text-red-600' : insights?.trend < 0 ? 'text-green-600' : 'text-gray-600'
              }`}>
                {insights?.trend > 0 ? '↗' : insights?.trend < 0 ? '↘' : '→'} {Math.abs(insights?.trend || 0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Insights Cards */}
        {insights && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 p-4 rounded-xl border-2 border-blue-200/50 shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <p className="text-xs text-blue-700 font-bold uppercase tracking-wider">Total</p>
              </div>
              <p className="text-2xl font-black text-blue-900">{insights.total.toLocaleString()}</p>
              <p className="text-xs text-blue-600 font-medium">ML consumed</p>
            </div>
            
            <div className="bg-gradient-to-br from-teal-50 via-teal-100 to-emerald-100 p-4 rounded-xl border-2 border-teal-200/50 shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                <p className="text-xs text-teal-700 font-bold uppercase tracking-wider">Average</p>
              </div>
              <p className="text-2xl font-black text-teal-900">{insights.average.toLocaleString()}</p>
              <p className="text-xs text-teal-600 font-medium">ML per period</p>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 via-orange-100 to-red-100 p-4 rounded-xl border-2 border-orange-200/50 shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                <p className="text-xs text-orange-700 font-bold uppercase tracking-wider">Peak</p>
              </div>
              <p className="text-2xl font-black text-orange-900">{insights.peak.toLocaleString()}</p>
              <p className="text-xs text-orange-600 font-medium">ML maximum</p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-indigo-100 p-4 rounded-xl border-2 border-purple-200/50 shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <p className="text-xs text-purple-700 font-bold uppercase tracking-wider">Efficiency</p>
              </div>
              <p className="text-lg font-black text-purple-900">{insights.efficiency}</p>
              <p className="text-xs text-purple-600 font-medium">usage rating</p>
            </div>
          </div>
        )}

        {/* Enhanced Chart */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-inner border border-gray-200/50">
          {data.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Droplets className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">No consumption data available for selected area</p>
              <p className="text-xs text-gray-400 mt-1">Try selecting a different time range or area</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="consumptionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0891b2" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#0891b2" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.6}/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                <XAxis 
                  dataKey="day" 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  label={{
                    value: "Million Liters (ML)",
                    angle: -90,
                    position: "insideLeft",
                    style: { textAnchor: 'middle', fill: '#64748b', fontSize: '12px' }
                  }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                  labelStyle={{ color: '#1f2937', fontWeight: 'bold' }}
                  formatter={(value: any, name?: string) => [
                    `${value} ML`,
                    name === 'consumption' ? '💧 Actual Consumption' : '📈 AI Forecast'
                  ]}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="rect"
                />

                <Line
                  type="monotone"
                  dataKey="consumption"
                  stroke="#0891b2"
                  strokeWidth={4}
                  dot={{ r: 6, fill: '#0891b2', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, fill: '#0891b2', strokeWidth: 3, stroke: '#fff' }}
                  name="💧 Actual Consumption"
                  fill="url(#consumptionGradient)"
                />

                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  strokeDasharray="8 4"
                  dot={{ r: 4, fill: '#06b6d4', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#06b6d4', strokeWidth: 2, stroke: '#fff' }}
                  name="📈 AI Forecast"
                  fill="url(#forecastGradient)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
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
  const [weatherData, setWeatherData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);

  const days = timeRange === "7D" ? 7 : timeRange === "30D" ? 30 : 90;

  const cityMap: Record<AreaType, string> = {
    central: "Bhopal",
    north: "Delhi",
    south: "Bangalore",
    east: "Kolkata",
    west: "Mumbai"
  };

  // IMD Official Rainfall Data (mm)
  const IMD_RAINFALL_DATA: Record<AreaType, Record<string, number>> = {
    north: { "Jan": 25, "Feb": 22, "Mar": 18, "Apr": 15, "May": 25, "Jun": 65, "Jul": 185, "Aug": 165, "Sep": 85, "Oct": 15, "Nov": 5, "Dec": 12 },
    west: { "Jan": 8, "Feb": 8, "Mar": 15, "Apr": 25, "May": 35, "Jun": 165, "Jul": 285, "Aug": 185, "Sep": 125, "Oct": 65, "Nov": 18, "Dec": 8 },
    south: { "Jan": 8, "Feb": 12, "Mar": 25, "Apr": 45, "May": 85, "Jun": 125, "Jul": 185, "Aug": 165, "Sep": 185, "Oct": 165, "Nov": 65, "Dec": 25 },
    east: { "Jan": 15, "Feb": 25, "Mar": 35, "Apr": 55, "May": 125, "Jun": 285, "Jul": 325, "Aug": 285, "Sep": 225, "Oct": 125, "Nov": 25, "Dec": 12 },
    central: { "Jan": 18, "Feb": 18, "Mar": 15, "Apr": 18, "May": 25, "Jun": 85, "Jul": 185, "Aug": 185, "Sep": 125, "Oct": 25, "Nov": 8, "Dec": 12 }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        // Fetch current weather
        const city = cityMap[area];
        const weatherResponse = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=no`);
        const weather = await weatherResponse.json();
        setWeatherData(weather);

        // Fetch historical data
        const { data: rows, error } = await supabase
          .from("water_consumption_all")
          .select("week, state, weekly_rainfall, reservoir_level")
          .order("week", { ascending: true });

        if (error || !rows) {
          // Use IMD data as fallback
          const imdData = IMD_RAINFALL_DATA[area];
          const months = Object.keys(imdData);
          const chartData = months.slice(-days/7).map((month, i) => ({
            day: month,
            rainfall: imdData[month],
            reservoir: 65 + Math.sin(i * 0.5) * 15 // Simulated reservoir data
          }));
          setData(chartData);
          setLoading(false);
          return;
        }

        const filtered = rows.filter((r: any) => STATE_TO_AREA_2[r.state] === area);

        const weeklyTotals: Record<string, { rainfall: number; reservoir: number; count: number }> = {};
        filtered.forEach((r: any) => {
          const week = r.week;
          const rainfall = Number(r.weekly_rainfall) || 0;
          const reservoir = Number(r.reservoir_level) || 0;

          if (!weeklyTotals[week]) weeklyTotals[week] = { rainfall: 0, reservoir: 0, count: 0 };
          weeklyTotals[week].rainfall += rainfall;
          weeklyTotals[week].reservoir += reservoir;
          weeklyTotals[week].count += 1;
        });

        const sorted = Object.entries(weeklyTotals)
          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
          .slice(-days);

        const chartData = sorted.map(([week, v]) => ({
          day: new Date(week).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          rainfall: Math.round(v.rainfall / v.count),
          reservoir: Math.round(v.reservoir / v.count),
        }));

        // Generate monthly overview
        const currentMonth = new Date().getMonth();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyOverview = monthNames.map((month, i) => ({
          month,
          rainfall: IMD_RAINFALL_DATA[area][month] || 0,
          isCurrentMonth: i === currentMonth
        }));

        setData(chartData);
        setMonthlyData(monthlyOverview);
      } catch (error) {
        console.error('Rainfall data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [area, days]);

  const totalRainfall = data.reduce((sum, d) => sum + d.rainfall, 0);
  const avgReservoir = data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.reservoir, 0) / data.length) : 0;
  const annualRainfall = monthlyData.reduce((sum, m) => sum + m.rainfall, 0);
  const currentSeason = (() => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 5) return "🌸 Pre-Monsoon";
    if (month >= 6 && month <= 9) return "🌧️ Monsoon";
    if (month >= 10 && month <= 11) return "🍂 Post-Monsoon";
    return "❄️ Winter";
  })();

  const areaLabels: Record<AreaType, string> = {
    central: "Central Zone",
    north: "North Zone",
    south: "South Zone",
    east: "East Zone",
    west: "West Zone",
  };

  if (loading) {
    return (
      <Card className="p-8 shadow-xl bg-gradient-to-br from-white to-blue-50">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="h-80 bg-gray-200 rounded-xl mb-6"></div>
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden shadow-2xl bg-gradient-to-br from-white via-blue-50 to-cyan-50 border-0">
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-200/20 to-cyan-200/20 rounded-full -translate-y-20 translate-x-20"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-indigo-200/20 to-purple-200/20 rounded-full translate-y-16 -translate-x-16"></div>
      
      <div className="relative z-10 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-3 mb-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse shadow-lg"></div>
              🌧️ Rainfall & Reservoir Intelligence
            </h3>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <span className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs font-medium">IMD Data</span>
              {areaLabels[area]} • Last {days} days • {currentSeason}
            </p>
            {weatherData && (
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                🌡️ Current: {Math.round(weatherData.current.temp_c)}°C • 
                💧 Humidity: {weatherData.current.humidity}% • 
                {weatherData.current.condition.text}
              </p>
            )}
          </div>
          <div className="text-right">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 shadow-xl transform hover:scale-105 transition-transform duration-300">
                <CloudRain className="w-6 h-6 text-white drop-shadow-sm" />
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-r from-teal-500 to-blue-500 shadow-xl transform hover:scale-105 transition-transform duration-300">
                <Droplets className="w-6 h-6 text-white drop-shadow-sm" />
              </div>
            </div>
            <div className="text-xs text-gray-500">Real-time Monitoring</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 p-4 rounded-xl border-2 border-blue-200/50 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <p className="text-xs text-blue-700 font-bold uppercase tracking-wider">Period Total</p>
            </div>
            <p className="text-2xl font-black text-blue-900">{totalRainfall}</p>
            <p className="text-xs text-blue-600 font-medium">mm rainfall</p>
          </div>
          
          <div className="bg-gradient-to-br from-teal-50 via-teal-100 to-emerald-100 p-4 rounded-xl border-2 border-teal-200/50 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-teal-500"></div>
              <p className="text-xs text-teal-700 font-bold uppercase tracking-wider">Avg Reservoir</p>
            </div>
            <p className="text-2xl font-black text-teal-900">{avgReservoir}%</p>
            <p className="text-xs text-teal-600 font-medium">capacity level</p>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-50 via-indigo-100 to-purple-100 p-4 rounded-xl border-2 border-indigo-200/50 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
              <p className="text-xs text-indigo-700 font-bold uppercase tracking-wider">Annual Expected</p>
            </div>
            <p className="text-2xl font-black text-indigo-900">{annualRainfall}</p>
            <p className="text-xs text-indigo-600 font-medium">mm total</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-pink-100 p-4 rounded-xl border-2 border-purple-200/50 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-purple-500"></div>
              <p className="text-xs text-purple-700 font-bold uppercase tracking-wider">Season Status</p>
            </div>
            <p className="text-lg font-black text-purple-900">{currentSeason}</p>
            <p className="text-xs text-purple-600 font-medium">
              {totalRainfall > 200 ? "Above Normal" : totalRainfall > 100 ? "Normal" : "Below Normal"}
            </p>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-inner border border-gray-200/50 mb-8">
          {data.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CloudRain className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">No rainfall data available for selected period</p>
              <p className="text-xs text-gray-400 mt-1">Using IMD seasonal averages</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="rainfallGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.6}/>
                  </linearGradient>
                  <linearGradient id="reservoirGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#0d9488" stopOpacity={0.6}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                <XAxis 
                  dataKey="day" 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  label={{
                    value: "mm / % level",
                    angle: -90,
                    position: "insideLeft",
                    style: { textAnchor: 'middle', fill: '#64748b', fontSize: '12px' }
                  }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                  labelStyle={{ color: '#1f2937', fontWeight: 'bold' }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="rect"
                />

                <Bar 
                  dataKey="rainfall" 
                  fill="url(#rainfallGradient)" 
                  radius={[8, 8, 0, 0]} 
                  name="🌧️ Rainfall (mm)"
                  stroke="#2563eb"
                  strokeWidth={1}
                />
                <Bar 
                  dataKey="reservoir" 
                  fill="url(#reservoirGradient)" 
                  radius={[8, 8, 0, 0]} 
                  name="💧 Reservoir Level (%)"
                  stroke="#0891b2"
                  strokeWidth={1}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {monthlyData.length > 0 && (
          <div className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-inner">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-lg">📅</span>
              Annual Rainfall Pattern (IMD Data)
            </h4>
            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
              {monthlyData.map((month, i) => (
                <div 
                  key={i} 
                  className={`text-center p-3 rounded-lg transition-all duration-300 hover:scale-105 ${
                    month.isCurrentMonth 
                      ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg' 
                      : 'bg-white/70 text-gray-700 hover:bg-white'
                  }`}
                >
                  <div className="text-xs font-bold mb-1">{month.month}</div>
                  <div className="text-sm font-black">{month.rainfall}</div>
                  <div className="text-xs opacity-75">mm</div>
                  {month.isCurrentMonth && (
                    <div className="text-xs mt-1 bg-white/20 rounded px-1">Current</div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 text-xs text-gray-600 text-center">
              💡 Monsoon season (Jun-Sep) typically accounts for 70-80% of annual rainfall
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ====================================================
   CHART: Rainfall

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
  const [groundwaterLevel, setGroundwaterLevel] = useState(0);
  const [soilMoisture, setSoilMoisture] = useState(0);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const cityMap: Record<AreaType, string> = {
    central: "Bhopal",
    north: "Delhi",
    south: "Bangalore",
    east: "Kolkata",
    west: "Mumbai"
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      try {
        // Fetch water consumption data
        const { data, error } = await supabase
          .from("water_consumption_all")
          .select(`state, weekly_rainfall, reservoir_level, temperature, weekly_consumption`)
          .order('week', { ascending: false })
          .limit(100);

        // Fetch current weather data
        const city = cityMap[area];
        const weatherResponse = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=no`);
        const weather = await weatherResponse.json();
        setWeatherData(weather);

        if (error || !data) return;

        const filtered = data.filter((r: any) => STATE_TO_AREA_3[r.state] === area);
        if (filtered.length === 0) return;

        // Calculate recent averages (last 4 weeks)
        const recent = filtered.slice(0, Math.min(20, filtered.length));
        const avg = (key: string) =>
          recent.reduce((s: any, r: any) => s + Number(r[key] || 0), 0) / recent.length;

        const avgRainfall = avg("weekly_rainfall");
        const avgReservoir = avg("reservoir_level");
        const avgTemp = avg("temperature");
        const avgConsumption = avg("weekly_consumption");
        
        // Enhanced drought risk calculation with multiple factors
        let score = 0;
        
        // Rainfall factor (40% weight)
        if (avgRainfall < 10) score += 40;
        else if (avgRainfall < 25) score += 30;
        else if (avgRainfall < 50) score += 15;
        
        // Reservoir level factor (30% weight)
        if (avgReservoir < 30) score += 30;
        else if (avgReservoir < 50) score += 20;
        else if (avgReservoir < 70) score += 10;
        
        // Temperature factor (20% weight)
        const currentTemp = weather?.current?.temp_c || avgTemp;
        if (currentTemp > 40) score += 20;
        else if (currentTemp > 35) score += 15;
        else if (currentTemp > 30) score += 8;
        
        // Consumption vs availability factor (10% weight)
        const consumptionRatio = avgConsumption / (avgReservoir + 1);
        if (consumptionRatio > 2) score += 10;
        else if (consumptionRatio > 1.5) score += 5;
        
        score = Math.min(100, Math.round(score));
        
        // Calculate additional metrics
        const groundwater = Math.max(20, 100 - score * 0.8); // Inverse correlation with drought risk
        const soilMoist = Math.max(15, avgRainfall * 1.5); // Based on recent rainfall
        const criticalDays = score > 80 ? 15 : score > 60 ? 25 : score > 40 ? 45 : 75;

        setRisk(score);
        setReservoir(Math.round(avgReservoir));
        setGroundwaterLevel(Math.round(groundwater));
        setSoilMoisture(Math.round(soilMoist));
        setDaysToCritical(criticalDays);
        
      } catch (error) {
        console.error('Drought risk calculation error:', error);
      } finally {
        setLoading(false);
      }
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

  if (loading) {
    return (
      <Card className="p-6 shadow-lg bg-gradient-to-br from-white to-gray-50">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="w-48 h-48 bg-gray-200 rounded-full mx-auto mb-6"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-20 bg-gray-200 rounded-xl"></div>
            <div className="h-20 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`relative overflow-hidden shadow-2xl ${colors.glow} bg-gradient-to-br from-white via-gray-50 to-slate-100 border-0`}>
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100/30 to-purple-100/30 rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cyan-100/30 to-teal-100/30 rounded-full translate-y-12 -translate-x-12"></div>
      
      <div className="relative z-10 p-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-3 mb-2">
              <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${colors.bg} animate-pulse shadow-lg`}></div>
              🌡️ Drought Risk Monitor
            </h3>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">AI-Powered</span>
              Real-time Analysis • {areaLabels[area]}
            </p>
            {weatherData && (
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                🌡️ Current: {Math.round(weatherData.current.temp_c)}°C • 
                💧 Humidity: {weatherData.current.humidity}%
              </p>
            )}
          </div>
          <div className={`p-4 rounded-2xl bg-gradient-to-r ${colors.bg} ${colors.glow} shadow-xl transform hover:scale-105 transition-transform duration-300`}>
            <AlertTriangle className="w-7 h-7 text-white drop-shadow-sm" />
          </div>
        </div>

        <div className="relative flex justify-center my-10">
          {/* Multiple glow rings */}
          <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${colors.bg} opacity-10 blur-2xl animate-pulse`}></div>
          <div className={`absolute inset-4 rounded-full bg-gradient-to-r ${colors.bg} opacity-15 blur-xl animate-pulse`} style={{ animationDelay: '0.5s' }}></div>
          
          {/* Main circular progress */}
          <div className="relative">
            <svg className="w-56 h-56 -rotate-90 drop-shadow-2xl">
              {/* Outer decorative ring */}
              <circle 
                cx="112" 
                cy="112" 
                r="95" 
                stroke="#e2e8f0" 
                strokeWidth="2" 
                fill="none" 
                className="opacity-30"
              />
              {/* Background circle */}
              <circle 
                cx="112" 
                cy="112" 
                r="85" 
                stroke="#f1f5f9" 
                strokeWidth="16" 
                fill="none" 
                className="drop-shadow-sm"
              />
              {/* Progress circle with enhanced gradient */}
              <defs>
                <linearGradient id={`gradient-${riskColor}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={riskColor === "green" ? "#10b981" : riskColor === "yellow" ? "#f59e0b" : "#ef4444"} />
                  <stop offset="50%" stopColor={riskColor === "green" ? "#059669" : riskColor === "yellow" ? "#d97706" : "#dc2626"} />
                  <stop offset="100%" stopColor={riskColor === "green" ? "#047857" : riskColor === "yellow" ? "#b45309" : "#b91c1c"} />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge> 
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/> 
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="112"
                cy="112"
                r="85"
                stroke={`url(#gradient-${riskColor})`}
                strokeWidth="16"
                strokeDasharray={`${risk * 5.34} 534`}
                strokeLinecap="round"
                fill="none"
                filter="url(#glow)"
                className="drop-shadow-lg transition-all duration-2000 ease-out"
              />
            </svg>

            {/* Enhanced center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`p-5 rounded-2xl bg-gradient-to-r ${colors.bg} shadow-2xl mb-3 transform hover:scale-110 transition-transform duration-300`}>
                <Droplets className="w-10 h-10 text-white drop-shadow-sm" />
              </div>
              <span className="text-5xl font-black text-gray-900 mb-2 drop-shadow-sm">{risk}%</span>
              <span className="text-sm text-gray-600 font-semibold uppercase tracking-wider">Risk Level</span>
              <div className="mt-2 px-3 py-1 bg-white/80 backdrop-blur-sm rounded-full">
                <span className="text-xs text-gray-700 font-medium">
                  {risk < 30 ? "🟢 Optimal" : risk < 60 ? "🟡 Caution" : "🔴 Critical"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <div className={`${colors.badge} px-8 py-4 rounded-2xl shadow-xl border-2 border-white/50 backdrop-blur-sm`}>
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors.bg} animate-pulse shadow-sm`}></div>
              <span className="font-bold text-xl">{riskStatus} Risk</span>
              <div className="text-2xl">
                {riskStatus === "Low" ? "🌊" : riskStatus === "Moderate" ? "⚠️" : "🚨"}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
          <div className={`inline-block px-6 py-3 rounded-xl ${colors.text} bg-white/70 backdrop-blur-sm border border-gray-200 shadow-md`}>
            <p className="font-semibold text-base">
              {riskStatus === "Low"
                ? "💧 Water resources are well-managed and sustainable"
                : riskStatus === "Moderate"
                ? "📊 Enhanced monitoring and conservation recommended"
                : "🚨 Urgent intervention required - Deploy emergency protocols"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 p-5 rounded-2xl border-2 border-blue-200/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm"></div>
              <p className="text-xs text-blue-700 font-bold uppercase tracking-wider">Reservoir</p>
            </div>
            <p className="text-3xl font-black text-blue-900 mb-1">{reservoir}%</p>
            <div className="w-full bg-blue-200 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 h-3 rounded-full transition-all duration-2000 ease-out shadow-inner" 
                style={{ width: `${reservoir}%` }}
              ></div>
            </div>
            <p className="text-xs text-blue-600 mt-2 font-medium">
              {reservoir > 70 ? "Excellent" : reservoir > 50 ? "Good" : reservoir > 30 ? "Low" : "Critical"}
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-indigo-100 p-5 rounded-2xl border-2 border-purple-200/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-purple-500 shadow-sm"></div>
              <p className="text-xs text-purple-700 font-bold uppercase tracking-wider">Days to Critical</p>
            </div>
            <p className="text-3xl font-black text-purple-900 mb-1">{daysToCritical}</p>
            <p className="text-xs text-purple-600 font-medium">days remaining</p>
            <div className="mt-2 text-xs text-purple-700">
              {daysToCritical > 60 ? "🟢 Safe" : daysToCritical > 30 ? "🟡 Monitor" : "🔴 Urgent"}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-50 via-emerald-100 to-teal-100 p-5 rounded-2xl border-2 border-emerald-200/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></div>
              <p className="text-xs text-emerald-700 font-bold uppercase tracking-wider">Groundwater</p>
            </div>
            <p className="text-3xl font-black text-emerald-900 mb-1">{groundwaterLevel}%</p>
            <div className="w-full bg-emerald-200 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-2000 ease-out shadow-inner" 
                style={{ width: `${groundwaterLevel}%` }}
              ></div>
            </div>
            <p className="text-xs text-emerald-600 mt-2 font-medium">
              {groundwaterLevel > 70 ? "Abundant" : groundwaterLevel > 50 ? "Adequate" : "Depleting"}
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 via-amber-100 to-orange-100 p-5 rounded-2xl border-2 border-amber-200/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm"></div>
              <p className="text-xs text-amber-700 font-bold uppercase tracking-wider">Soil Moisture</p>
            </div>
            <p className="text-3xl font-black text-amber-900 mb-1">{soilMoisture}%</p>
            <div className="w-full bg-amber-200 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 h-3 rounded-full transition-all duration-2000 ease-out shadow-inner" 
                style={{ width: `${soilMoisture}%` }}
              ></div>
            </div>
            <p className="text-xs text-amber-600 mt-2 font-medium">
              {soilMoisture > 60 ? "Moist" : soilMoisture > 30 ? "Moderate" : "Dry"}
            </p>
          </div>
        </div>

        {/* Action recommendations */}
        <div className="mt-8 p-6 bg-gradient-to-r from-slate-50 to-gray-100 rounded-2xl border border-gray-200 shadow-inner">
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-lg">💡</span>
            Recommended Actions
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {risk > 70 && (
              <div className="flex items-center gap-2 text-red-700 bg-red-50 p-2 rounded-lg">
                <span>🚨</span>
                <span>Activate emergency water reserves</span>
              </div>
            )}
            {reservoir < 40 && (
              <div className="flex items-center gap-2 text-orange-700 bg-orange-50 p-2 rounded-lg">
                <span>⚡</span>
                <span>Implement water rationing measures</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-blue-700 bg-blue-50 p-2 rounded-lg">
              <span>📊</span>
              <span>Monitor consumption patterns daily</span>
            </div>
            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-2 rounded-lg">
              <span>🌱</span>
              <span>Promote water conservation practices</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ====================================================
   WEATHER INTEGRATION
==================================================== */

interface WeatherData {
  location: { 
    name: string;
    region?: string;
    country?: string;
  };
  current: {
    temp_c: number;
    humidity: number;
    condition: { text: string };
    wind_kph: number;
    feelslike_c?: number;
    pressure_mb?: number;
    vis_km?: number;
    air_quality?: {
      'us-epa-index'?: number;
    };
  };
}

function WeatherWidget({ area }: { area: AreaType }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  const cityMap: Record<AreaType, string> = {
    central: "Bhopal",
    north: "Delhi",
    south: "Bangalore",
    east: "Kolkata",
    west: "Mumbai"
  };
  
  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      try {
        const city = cityMap[area];
        // Fetch current weather
        const currentResponse = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=yes`);
        const currentData = await currentResponse.json();
        setWeather(currentData);
        
        // Fetch 3-day forecast
        const forecastResponse = await fetch(`http://api.weatherapi.com/v1/forecast.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&days=3&aqi=no`);
        const forecastData = await forecastResponse.json();
        setForecast(forecastData);
      } catch (error) {
        console.error('Weather fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWeather();
  }, [area]);
  
  if (loading) {
    return (
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-100 shadow-xl">
        <div className="animate-pulse">
          <div className="h-6 bg-blue-200 rounded w-1/2 mb-4"></div>
          <div className="h-12 bg-blue-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-blue-200 rounded w-2/3"></div>
        </div>
      </Card>
    );
  }
  
  if (!weather) return null;
  
  const getWeatherIcon = (condition: string) => {
    const lower = condition.toLowerCase();
    if (lower.includes('rain') || lower.includes('drizzle')) return '🌧️';
    if (lower.includes('cloud')) return '☁️';
    if (lower.includes('sun') || lower.includes('clear')) return '☀️';
    if (lower.includes('storm')) return '⛈️';
    if (lower.includes('snow')) return '❄️';
    if (lower.includes('fog') || lower.includes('mist')) return '🌫️';
    return '🌤️';
  };
  
  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return { bg: 'from-green-400 to-emerald-500', text: 'text-green-700', label: 'Good' };
    if (aqi <= 100) return { bg: 'from-yellow-400 to-orange-400', text: 'text-yellow-700', label: 'Moderate' };
    if (aqi <= 150) return { bg: 'from-orange-400 to-red-400', text: 'text-orange-700', label: 'Unhealthy' };
    return { bg: 'from-red-500 to-rose-600', text: 'text-red-700', label: 'Hazardous' };
  };
  
  const aqi = weather.current?.air_quality?.['us-epa-index'] || 50;
  const aqiColors = getAQIColor(aqi);
  
  return (
    <Card className="relative overflow-hidden shadow-2xl bg-gradient-to-br from-white via-blue-50 to-cyan-100 border-0">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/30 to-cyan-200/30 rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-200/30 to-blue-200/30 rounded-full translate-y-12 -translate-x-12"></div>
      
      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h4 className="font-bold text-xl text-gray-900 flex items-center gap-2 mb-1">
              <span className="text-2xl">{getWeatherIcon(weather.current.condition.text)}</span>
              {weather.location.name}
            </h4>
            <p className="text-sm text-gray-600 flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Live</span>
              {weather.location.region || 'India'}, {weather.location.country || 'IN'}
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black text-blue-600 mb-1">
              {Math.round(weather.current.temp_c)}°C
            </div>
            <div className="text-xs text-gray-500">
              Feels like {Math.round(weather.current.feelslike_c || weather.current.temp_c)}°C
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <p className="text-lg font-semibold text-gray-800 mb-2">{weather.current.condition.text}</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-blue-200/50">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-blue-500">💧</span>
                <span className="text-xs text-blue-700 font-medium">HUMIDITY</span>
              </div>
              <div className="text-lg font-bold text-blue-900">{weather.current.humidity}%</div>
            </div>
            <div className="bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-blue-200/50">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-blue-500">💨</span>
                <span className="text-xs text-blue-700 font-medium">WIND</span>
              </div>
              <div className="text-lg font-bold text-blue-900">{weather.current.wind_kph} km/h</div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-blue-200/50">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-blue-500">🌡️</span>
              <span className="text-xs text-blue-700 font-medium">PRESSURE</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{weather.current.pressure_mb || 1013} mb</div>
          </div>
          <div className="bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-blue-200/50">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-blue-500">👁️</span>
              <span className="text-xs text-blue-700 font-medium">VISIBILITY</span>
            </div>
            <div className="text-lg font-bold text-blue-900">{weather.current.vis_km || 10} km</div>
          </div>
        </div>
        
        <div className={`p-4 rounded-xl bg-gradient-to-r ${aqiColors.bg} text-white shadow-lg mb-4`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold opacity-90">AIR QUALITY INDEX</div>
              <div className="text-2xl font-black">{aqi}</div>
              <div className="text-sm font-medium">{aqiColors.label}</div>
            </div>
            <div className="text-3xl">🌬️</div>
          </div>
        </div>
        
        {forecast && (
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-blue-200/50">
            <h5 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <span>📅</span>
              3-Day Forecast
            </h5>
            <div className="grid grid-cols-3 gap-2">
              {forecast.forecast.forecastday.map((day: any, i: number) => (
                <div key={i} className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-xs text-blue-600 font-medium mb-1">
                    {i === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                  </div>
                  <div className="text-lg mb-1">{getWeatherIcon(day.day.condition.text)}</div>
                  <div className="text-sm font-bold text-blue-900">
                    {Math.round(day.day.maxtemp_c)}°/{Math.round(day.day.mintemp_c)}°
                  </div>
                  <div className="text-xs text-blue-600">{Math.round(day.day.totalprecip_mm)}mm</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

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
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState<any>(null);

  const cityMap: Record<AreaType, string> = {
    central: "Bhopal",
    north: "Delhi",
    south: "Bangalore",
    east: "Kolkata",
    west: "Mumbai"
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch weather data for additional context
        const city = cityMap[area];
        const weatherResponse = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=no`);
        const weather = await weatherResponse.json();
        setWeatherData(weather);

        // Fetch consumption data
        const { data, error } = await supabase
          .from("water_consumption_all")
          .select("weekly_consumption, weekly_rainfall, temperature, season, state")
          .order('week', { ascending: false })
          .limit(200);

        if (!error && data) {
          setRows(data.filter((r: any) => STATE_TO_AREA_4[r.state] === area));
        }
      } catch (error) {
        console.error('Forecast data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [area]);

  const forecasts = useMemo(() => {
    if (rows.length === 0) return [];

    const avg = (a: number[]) => Math.round(a.reduce((x: any, y: any) => x + y, 0) / a.length);
    const recent = rows.slice(0, 30); // Last 30 records
    const last7 = recent.slice(0, 7);
    const last30 = recent;

    const nextWeek = avg(last7.map((r: any) => r.weekly_consumption));
    const nextMonth = avg(last30.map((r) => r.weekly_consumption));
    const avgTemp = avg(recent.map((r) => r.temperature));
    const avgRainfall = avg(recent.map((r) => r.weekly_rainfall));

    // Season analysis
    const seasonCounts: Record<string, { consumption: number; count: number }> = {};
    rows.forEach((r: any) => {
      if (!seasonCounts[r.season]) seasonCounts[r.season] = { consumption: 0, count: 0 };
      seasonCounts[r.season].consumption += r.weekly_consumption;
      seasonCounts[r.season].count += 1;
    });

    const seasonAvgs = Object.entries(seasonCounts).map(([season, data]) => ({
      season,
      avgConsumption: data.consumption / data.count
    }));
    const peakSeason = seasonAvgs.sort((a, b) => b.avgConsumption - a.avgConsumption)[0]?.season ?? "Summer";

    const conf = { rf: 91, lstm: 93, ensemble: 95 };
    const currentTemp = weatherData?.current?.temp_c || avgTemp;

    return [
      {
        title: "Next Week Forecast",
        value: nextWeek,
        unit: "ML",
        trend: nextWeek > avg(last30.map(r => r.weekly_consumption)) ? "up" : "down",
        icon: Calendar,
        confidence: conf[modelType],
        subtitle: `Based on ${last7.length} recent data points`,
        color: "blue"
      },
      {
        title: "Monthly Projection",
        value: nextMonth,
        unit: "ML",
        trend: avgTemp > 30 ? "up" : "down",
        icon: CloudRain,
        confidence: conf[modelType] - 2,
        subtitle: `Temp: ${Math.round(currentTemp)}°C, Rainfall: ${avgRainfall}mm`,
        color: "teal"
      },
      {
        title: "Peak Season",
        value: peakSeason,
        unit: "Demand",
        trend: "up",
        icon: TrendingUp,
        confidence: conf[modelType] - 4,
        subtitle: `Highest consumption period`,
        color: "purple"
      },
    ];
  }, [rows, modelType, weatherData]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="p-6 h-[280px] shadow-xl">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-12 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
              <div className="h-2 bg-gray-200 rounded w-full"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {forecasts.map((f, i) => {
        const Icon = f.icon;
        const TrendIcon = f.trend === "up" ? TrendingUp : TrendingDown;
        
        const colorSchemes = {
          blue: {
            bg: "from-blue-50 via-blue-100 to-cyan-100",
            border: "border-blue-200/50",
            icon: "from-blue-500 to-cyan-500",
            text: "text-blue-900",
            accent: "text-blue-600"
          },
          teal: {
            bg: "from-teal-50 via-teal-100 to-emerald-100",
            border: "border-teal-200/50",
            icon: "from-teal-500 to-emerald-500",
            text: "text-teal-900",
            accent: "text-teal-600"
          },
          purple: {
            bg: "from-purple-50 via-purple-100 to-indigo-100",
            border: "border-purple-200/50",
            icon: "from-purple-500 to-indigo-500",
            text: "text-purple-900",
            accent: "text-purple-600"
          }
        };
        
        const colors = colorSchemes[f.color as keyof typeof colorSchemes];

        return (
          <Card key={i} className={`relative overflow-hidden p-6 h-[280px] shadow-2xl bg-gradient-to-br ${colors.bg} border-2 ${colors.border} hover:shadow-3xl transition-all duration-300 hover:scale-105`}>
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/20 rounded-full -translate-y-10 translate-x-10"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl bg-gradient-to-r ${colors.icon} shadow-xl`}>
                  <Icon className="w-6 h-6 text-white drop-shadow-sm" />
                </div>
                <div className="flex items-center gap-1">
                  <TrendIcon className={`w-4 h-4 ${f.trend === "up" ? "text-green-600" : "text-red-600"}`} />
                  <span className={`text-xs font-bold ${f.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                    {f.trend === "up" ? "↗" : "↘"}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <h4 className={`text-sm font-bold ${colors.accent} mb-2 uppercase tracking-wider`}>{f.title}</h4>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className={`text-4xl font-black ${colors.text}`}>
                    {typeof f.value === "number" ? f.value.toLocaleString() : f.value}
                  </span>
                  <span className={`text-lg font-bold ${colors.accent}`}>{f.unit}</span>
                </div>
                <p className={`text-xs ${colors.accent} font-medium`}>{f.subtitle}</p>
              </div>

              <div className="mb-4">
                <div className={`flex items-center justify-between text-xs ${colors.accent} mb-2`}>
                  <span className="font-bold">AI Confidence ({modelType.toUpperCase()})</span>
                  <span className="font-bold">{f.confidence}%</span>
                </div>
                <div className="w-full bg-white/50 h-3 rounded-full overflow-hidden">
                  <div 
                    className={`bg-gradient-to-r ${colors.icon} h-3 rounded-full transition-all duration-2000 ease-out shadow-inner`}
                    style={{ width: `${f.confidence}%` }}
                  />
                </div>
              </div>
              
              <div className={`text-center p-2 bg-white/30 backdrop-blur-sm rounded-lg border border-white/50`}>
                <div className={`text-xs font-bold ${colors.text}`}>
                  {f.confidence > 90 ? "🎯 High Accuracy" : f.confidence > 80 ? "✅ Reliable" : "⚠️ Moderate"}
                </div>
              </div>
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
      <WeatherWidget area={area as any} />
      <WaterInsightsPanel area={area as any} />
      <ForecastCards modelType={modelType as any} area={area as any} />
      <WaterConsumptionChart timeRange={timeRange as any} area={area as any} />
      <RainfallChart timeRange={timeRange as any} area={area as any} />
      <DroughtRiskIndicator area={area as any} />
    </div>
  );
}

/* ================= WATER INSIGHTS PANEL ================= */

const STATE_WATER_CAPACITY: Record<string, number> = {
  "Delhi": 86, "Uttar Pradesh": 828, "Punjab": 1436, "Haryana": 1071,
  "Karnataka": 1784, "Tamil Nadu": 820, "Andhra Pradesh": 1555, "Telangana": 1239,
  "Maharashtra": 1654, "Gujarat": 1503, "Rajasthan": 780, "Goa": 2439,
  "West Bengal": 1473, "Bihar": 1186, "Odisha": 2397, "Jharkhand": 2015,
  "Madhya Pradesh": 1951, "Chhattisgarh": 4391
};

const WATER_UTILIZATION_EFFICIENCY: Record<string, number> = {
  "Delhi": 89, "Uttar Pradesh": 76, "Punjab": 85, "Haryana": 82,
  "Karnataka": 72, "Tamil Nadu": 79, "Andhra Pradesh": 68, "Telangana": 73,
  "Maharashtra": 75, "Gujarat": 78, "Rajasthan": 91, "Goa": 62,
  "West Bengal": 69, "Bihar": 71, "Odisha": 59, "Jharkhand": 64,
  "Madhya Pradesh": 61, "Chhattisgarh": 58
};

const IMD_RAINFALL_DATA: Record<string, Record<string, number>> = {
  "Delhi": { "Jan": 25, "Feb": 22, "Mar": 18, "Apr": 15, "May": 25, "Jun": 65, "Jul": 185, "Aug": 165, "Sep": 85, "Oct": 15, "Nov": 5, "Dec": 12 },
  "Maharashtra": { "Jan": 8, "Feb": 8, "Mar": 15, "Apr": 25, "May": 35, "Jun": 165, "Jul": 285, "Aug": 185, "Sep": 125, "Oct": 65, "Nov": 18, "Dec": 8 },
  "Karnataka": { "Jan": 8, "Feb": 12, "Mar": 25, "Apr": 45, "May": 85, "Jun": 125, "Jul": 185, "Aug": 165, "Sep": 185, "Oct": 165, "Nov": 65, "Dec": 25 },
  "West Bengal": { "Jan": 15, "Feb": 25, "Mar": 35, "Apr": 55, "May": 125, "Jun": 285, "Jul": 325, "Aug": 285, "Sep": 225, "Oct": 125, "Nov": 25, "Dec": 12 },
  "Uttar Pradesh": { "Jan": 18, "Feb": 18, "Mar": 15, "Apr": 18, "May": 25, "Jun": 85, "Jul": 185, "Aug": 185, "Sep": 125, "Oct": 25, "Nov": 8, "Dec": 12 }
};

function WaterInsightsPanel({ area }: { area: AreaType }) {
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [realTimeData, setRealTimeData] = useState<any>(null);

  const cityMap: Record<AreaType, string> = {
    central: "Bhopal",
    north: "Delhi",
    south: "Bangalore",
    east: "Kolkata",
    west: "Mumbai"
  };

  useEffect(() => {
    const generateInsights = async () => {
      setLoading(true);
      
      try {
        // Fetch current weather data
        const city = cityMap[area];
        const weatherResponse = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=no`);
        const weather = await weatherResponse.json();
        setWeatherData(weather);

        // Fetch real-time consumption data
        const { data: consumptionData, error } = await supabase
          .from("water_consumption_all")
          .select("state, weekly_consumption, weekly_rainfall, reservoir_level, temperature")
          .order('week', { ascending: false })
          .limit(50);

        const zoneStates: Record<AreaType, string[]> = {
          north: ["Delhi", "Uttar Pradesh", "Punjab", "Haryana", "Uttarakhand", "Himachal Pradesh"],
          south: ["Karnataka", "Tamil Nadu", "Andhra Pradesh", "Telangana", "Kerala"],
          west: ["Maharashtra", "Gujarat", "Rajasthan", "Goa"],
          east: ["West Bengal", "Bihar", "Odisha", "Jharkhand", "Assam"],
          central: ["Madhya Pradesh", "Chhattisgarh"]
        };

        const states = zoneStates[area] || [];
        const criticalStates = states.filter(state => (STATE_WATER_CAPACITY[state] || 1500) < 1000);
        const avgEfficiency = states.reduce((sum, state) => sum + (WATER_UTILIZATION_EFFICIENCY[state] || 65), 0) / states.length;
        
        // Calculate real-time metrics
        const zoneData = consumptionData?.filter((r: any) => states.includes(r.state)) || [];
        const avgConsumption = zoneData.length > 0 ? zoneData.reduce((sum: any, r: any) => sum + (r.weekly_consumption || 0), 0) / zoneData.length : 0;
        const avgReservoir = zoneData.length > 0 ? zoneData.reduce((sum: any, r: any) => sum + (r.reservoir_level || 0), 0) / zoneData.length : 0;
        const avgRainfall = zoneData.length > 0 ? zoneData.reduce((sum: any, r: any) => sum + (r.weekly_rainfall || 0), 0) / zoneData.length : 0;
        
        const areaStates: Record<AreaType, string> = {
          north: "Delhi", south: "Karnataka", west: "Maharashtra", east: "West Bengal", central: "Madhya Pradesh"
        };
        const representativeState = areaStates[area];
        const rainfallData = IMD_RAINFALL_DATA[representativeState] || IMD_RAINFALL_DATA["Delhi"];
        const annualRainfall = Object.values(rainfallData).reduce((sum, val) => sum + val, 0);

        // Enhanced recommendations based on real data
        const recommendations = [];
        const alerts = [];
        
        if (criticalStates.length > 0) {
          alerts.push({
            type: "critical",
            title: "Water Scarcity Alert",
            message: `${criticalStates.length} states below 1000 m³/capita threshold`,
            states: criticalStates
          });
          recommendations.push("🚨 Deploy emergency water supply systems to critical states");
          recommendations.push("💧 Implement immediate water rationing in affected areas");
        }
        
        if (avgReservoir < 40) {
          alerts.push({
            type: "warning",
            title: "Low Reservoir Levels",
            message: `Average reservoir at ${Math.round(avgReservoir)}% capacity`,
            impact: "High"
          });
          recommendations.push("⚡ Activate backup water sources and storage facilities");
        }
        
        if (avgEfficiency < 60) {
          recommendations.push("🔧 Upgrade water distribution infrastructure for better efficiency");
        }
        
        if (weather?.current?.temp_c > 35) {
          recommendations.push("🌡️ Increase monitoring due to high temperature conditions");
        }
        
        recommendations.push("📊 Implement AI-driven demand forecasting systems");
        recommendations.push("🌱 Promote smart irrigation and water-efficient technologies");
        recommendations.push("🏭 Encourage industrial water recycling and reuse programs");

        // Water stress index calculation
        const stressFactors = {
          capacity: criticalStates.length / states.length * 40,
          efficiency: (100 - avgEfficiency) * 0.3,
          reservoir: (100 - avgReservoir) * 0.2,
          temperature: weather?.current?.temp_c > 35 ? 10 : 0
        };
        const waterStressIndex = Math.min(100, Object.values(stressFactors).reduce((sum, val) => sum + val, 0));

        setRealTimeData({
          avgConsumption: Math.round(avgConsumption),
          avgReservoir: Math.round(avgReservoir),
          avgRainfall: Math.round(avgRainfall),
          waterStressIndex: Math.round(waterStressIndex)
        });

        setInsights({
          totalStates: states.length,
          criticalStates: criticalStates.length,
          avgEfficiency: Math.round(avgEfficiency),
          annualRainfall,
          criticalStatesList: criticalStates,
          recommendations,
          alerts,
          lastUpdated: new Date().toLocaleString('en-IN')
        });
        
      } catch (error) {
        console.error('Insights generation error:', error);
      } finally {
        setLoading(false);
      }
    };

    generateInsights();
  }, [area]);

  if (loading) {
    return (
      <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-indigo-50 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-white/20 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-1/2"></div>
          </div>
        </div>
        <div className="p-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (!insights) return null;

  const getStressColor = (index: number) => {
    if (index < 30) return { bg: "from-green-500 to-emerald-600", text: "text-green-700", badge: "bg-green-100 text-green-800" };
    if (index < 60) return { bg: "from-yellow-500 to-orange-500", text: "text-yellow-700", badge: "bg-yellow-100 text-yellow-800" };
    return { bg: "from-red-500 to-rose-600", text: "text-red-700", badge: "bg-red-100 text-red-800" };
  };

  const stressColors = realTimeData ? getStressColor(realTimeData.waterStressIndex) : { bg: "from-blue-500 to-cyan-600", text: "text-blue-700", badge: "bg-blue-100 text-blue-800" };

  return (
    <Card className="relative overflow-hidden shadow-2xl border-0 bg-gradient-to-br from-white via-slate-50 to-indigo-50">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-200/20 to-purple-200/20 rounded-full -translate-y-32 translate-x-32"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-cyan-200/20 to-blue-200/20 rounded-full translate-y-24 -translate-x-24"></div>
      
      {/* Enhanced Header */}
      <div className="relative z-10 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg">
              <Brain className="h-8 w-8 drop-shadow-sm" />
            </div>
            <div>
              <h3 className="text-2xl font-black mb-1 flex items-center gap-2">
                🧠 Water Intelligence Hub
                <span className="text-lg">⚡</span>
              </h3>
              <p className="text-indigo-100 text-sm flex items-center gap-2">
                <span className="px-2 py-1 bg-white/20 rounded-full text-xs font-bold">AI-POWERED</span>
                Real-time analysis for {area.toUpperCase()} zone
                {weatherData && (
                  <span className="text-xs opacity-75">• {Math.round(weatherData.current.temp_c)}°C</span>
                )}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-indigo-200 mb-1">Last Updated</div>
            <div className="text-sm font-bold">{insights.lastUpdated}</div>
            {realTimeData && (
              <div className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${stressColors.badge}`}>
                Stress Index: {realTimeData.waterStressIndex}%
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="relative z-10 p-8">
        {/* Enhanced Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="group text-center p-6 bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 rounded-2xl border-2 border-blue-200/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-shadow">
              <span className="text-white text-xl font-bold">{insights.totalStates}</span>
            </div>
            <div className="text-2xl font-black text-blue-900 mb-1">{insights.totalStates}</div>
            <div className="text-xs text-blue-700 font-bold uppercase tracking-wider">Total States</div>
            <div className="text-xs text-blue-600 mt-1">Under Monitoring</div>
          </div>
          
          <div className="group text-center p-6 bg-gradient-to-br from-red-50 via-red-100 to-rose-100 rounded-2xl border-2 border-red-200/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-shadow">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black text-red-900 mb-1">{insights.criticalStates}</div>
            <div className="text-xs text-red-700 font-bold uppercase tracking-wider">Critical States</div>
            <div className="text-xs text-red-600 mt-1">Need Intervention</div>
          </div>
          
          <div className="group text-center p-6 bg-gradient-to-br from-green-50 via-green-100 to-emerald-100 rounded-2xl border-2 border-green-200/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-shadow">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black text-green-900 mb-1">{insights.avgEfficiency}%</div>
            <div className="text-xs text-green-700 font-bold uppercase tracking-wider">Avg Efficiency</div>
            <div className="text-xs text-green-600 mt-1">
              {insights.avgEfficiency > 80 ? "Excellent" : insights.avgEfficiency > 60 ? "Good" : "Needs Improvement"}
            </div>
          </div>
          
          <div className="group text-center p-6 bg-gradient-to-br from-cyan-50 via-cyan-100 to-teal-100 rounded-2xl border-2 border-cyan-200/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-shadow">
              <CloudRain className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black text-cyan-900 mb-1">{insights.annualRainfall}</div>
            <div className="text-xs text-cyan-700 font-bold uppercase tracking-wider">Annual Rainfall</div>
            <div className="text-xs text-cyan-600 mt-1">mm expected</div>
          </div>
        </div>

        {/* Real-time Data Section */}
        {realTimeData && (
          <div className="mb-8 p-6 bg-gradient-to-r from-slate-50 via-gray-50 to-slate-100 rounded-2xl border-2 border-gray-200/50 shadow-inner">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-lg">📊</span>
              Real-time Zone Metrics
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-white/70 rounded-xl border border-gray-200">
                <div className="text-lg font-black text-blue-900">{realTimeData.avgConsumption}</div>
                <div className="text-xs text-blue-600">ML Avg Consumption</div>
              </div>
              <div className="text-center p-3 bg-white/70 rounded-xl border border-gray-200">
                <div className="text-lg font-black text-teal-900">{realTimeData.avgReservoir}%</div>
                <div className="text-xs text-teal-600">Avg Reservoir Level</div>
              </div>
              <div className="text-center p-3 bg-white/70 rounded-xl border border-gray-200">
                <div className="text-lg font-black text-indigo-900">{realTimeData.avgRainfall}</div>
                <div className="text-xs text-indigo-600">mm Avg Rainfall</div>
              </div>
              <div className="text-center p-3 bg-white/70 rounded-xl border border-gray-200">
                <div className={`text-lg font-black ${stressColors.text}`}>{realTimeData.waterStressIndex}%</div>
                <div className={`text-xs ${stressColors.text}`}>Water Stress Index</div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Alerts Section */}
        {insights.alerts && insights.alerts.length > 0 && (
          <div className="mb-8">
            {insights.alerts.map((alert: any, i: number) => (
              <div key={i} className={`mb-4 p-6 rounded-2xl border-2 shadow-lg ${
                alert.type === 'critical' 
                  ? 'bg-gradient-to-r from-red-50 via-red-100 to-rose-100 border-red-200/50' 
                  : 'bg-gradient-to-r from-orange-50 via-orange-100 to-amber-100 border-orange-200/50'
              }`}>
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl shadow-lg ${
                    alert.type === 'critical' 
                      ? 'bg-gradient-to-r from-red-500 to-rose-500' 
                      : 'bg-gradient-to-r from-orange-500 to-amber-500'
                  }`}>
                    <AlertTriangle className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`font-bold text-lg ${
                        alert.type === 'critical' ? 'text-red-800' : 'text-orange-800'
                      }`}>
                        {alert.title}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        alert.type === 'critical' 
                          ? 'bg-red-200 text-red-800' 
                          : 'bg-orange-200 text-orange-800'
                      }`}>
                        {alert.type.toUpperCase()}
                      </span>
                    </div>
                    <p className={`text-sm font-medium mb-3 ${
                      alert.type === 'critical' ? 'text-red-700' : 'text-orange-700'
                    }`}>
                      {alert.message}
                    </p>
                    {alert.states && (
                      <div className="flex flex-wrap gap-2">
                        {alert.states.map((state: string) => (
                          <Badge key={state} className={`text-xs ${
                            alert.type === 'critical' 
                              ? 'bg-red-100 text-red-800 border-red-200' 
                              : 'bg-orange-100 text-orange-800 border-orange-200'
                          }`}>
                            {state}: {STATE_WATER_CAPACITY[state]} m³/capita
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Enhanced Recommendations */}
        <div className="p-6 bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-100 rounded-2xl border-2 border-purple-200/50 shadow-inner">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl shadow-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl text-purple-800">🎯 Strategic Recommendations</span>
              <p className="text-sm text-purple-600 mt-1">AI-generated actionable insights for optimal water management</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.recommendations.map((rec: string, i: number) => {
              const priority = i < 2 ? 'high' : i < 4 ? 'medium' : 'low';
              const colors = {
                high: 'bg-red-50 border-red-200 text-red-700',
                medium: 'bg-yellow-50 border-yellow-200 text-yellow-700',
                low: 'bg-green-50 border-green-200 text-green-700'
              };
              
              return (
                <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border-2 shadow-sm hover:shadow-md transition-shadow ${colors[priority]}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    priority === 'high' ? 'bg-red-200 text-red-800' :
                    priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-green-200 text-green-800'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium">{rec}</span>
                    <div className={`mt-1 text-xs px-2 py-1 rounded-full inline-block ${
                      priority === 'high' ? 'bg-red-100 text-red-600' :
                      priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {priority.toUpperCase()} PRIORITY
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
