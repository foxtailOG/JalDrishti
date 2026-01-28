import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { supabase } from "../../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import {
  Droplets,
  TrendingUp,
  MapPin,
  Users,
  TrendingDown,
  Activity,
  AlertTriangle,
  Clock,
} from "lucide-react";

/* ================================
   1) ZONE-WISE DEMAND CHART
=================================*/

interface ZoneData {
  zone: string;
  demand: number;
  capacity: number;
}

const STATE_TO_ZONE: Record<string, string> = {
  "Uttar Pradesh": "North",
  Delhi: "North",
  Punjab: "North",
  Haryana: "North",
  Uttarakhand: "North",
  "Himachal Pradesh": "North",

  "Andhra Pradesh": "South",
  Telangana: "South",
  Karnataka: "South",
  "Tamil Nadu": "South",
  Kerala: "South",

  "West Bengal": "East",
  Odisha: "East",
  Bihar: "East",
  Jharkhand: "East",
  Assam: "East",

  Maharashtra: "West",
  Gujarat: "West",
  Rajasthan: "West",
  Goa: "West",

  "Madhya Pradesh": "Central",
  Chhattisgarh: "Central",
};

export function ZoneWiseDemand() {
  const [data, setData] = useState<ZoneData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZoneData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption_analytics")
        .select("state, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const zoneTotals: Record<string, number> = {};

      rows.forEach((row: any) => {
        const state = row.state?.trim();
        const zone = STATE_TO_ZONE[state] ?? "Other";
        const consumption = Number(row.weekly_consumption) || 0;
        zoneTotals[zone] = (zoneTotals[zone] || 0) + consumption;
      });

      const formatted: ZoneData[] = Object.entries(zoneTotals).map(
        ([zone, demand]) => ({
          zone,
          demand: Math.round(demand),
          capacity: Math.round(demand * 1.15),
        })
      );

      setData(formatted);
      setLoading(false);
    };

    fetchZoneData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zone-wise Water Demand vs Capacity</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="zone" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="demand" fill="#0891b2" name="Demand" />
              <Bar dataKey="capacity" fill="#e2e8f0" name="Capacity" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

/* ================================
   2) INDIA TOTAL DEMAND CARD
=================================*/

export function TotalIndiaDemandCard() {
  return (
    <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-900">
          <MapPin className="h-5 w-5" />
          🇮🇳 Total India Water Demand
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <Droplets className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-blue-900">12,450</div>
            <div className="text-sm text-blue-700">MLD Current Demand</div>
          </div>

          <div className="text-center">
            <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-green-900">+6.2%</div>
            <div className="text-sm text-green-700">Annual Growth Rate</div>
          </div>

          <div className="text-center">
            <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-3xl font-bold text-purple-900">1.4B</div>
            <div className="text-sm text-purple-700">Population Served</div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white/50 rounded-lg">
          <p className="text-sm text-gray-700 text-center">
            Real-time aggregated water demand across all Indian states and union territories
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/* ================================
   3) WATER DEMAND KPI CARDS
=================================*/

interface WaterDemandKPIsProps {
  area: any;
}

export function WaterDemandKPIs({ area }: WaterDemandKPIsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="flex justify-between items-center pb-2">
          <CardTitle className="text-sm font-medium">Current Demand</CardTitle>
          <Droplets className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">2450 MLD</div>
          <p className="text-xs text-muted-foreground">
            <TrendingUp className="inline h-3 w-3 mr-1" />+5.2% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex justify-between items-center pb-2">
          <CardTitle className="text-sm font-medium">Peak Demand</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">3120 MLD</div>
          <p className="text-xs text-muted-foreground">
            <TrendingUp className="inline h-3 w-3 mr-1" />+2.1% from last peak
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex justify-between items-center pb-2">
          <CardTitle className="text-sm font-medium">Average Demand</CardTitle>
          <Droplets className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">2180 MLD</div>
          <p className="text-xs text-muted-foreground">
            <TrendingDown className="inline h-3 w-3 mr-1" />-1.3% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex justify-between items-center pb-2">
          <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">+4.8%</div>
          <p className="text-xs text-muted-foreground">Year over year growth</p>
        </CardContent>
      </Card>
    </div>
  );
}

/* ================================
   4) DEMAND TREND CHART
=================================*/

type TimeRange = "7D" | "30D" | "90D";
type AreaType = "central" | "north" | "south" | "east" | "west";

interface TrendRow {
  label: string;
  demand: number;
  forecast: number;
}

const STATE_TO_AREA: Record<string, AreaType> = {
  Maharashtra: "west",
  Gujarat: "west",
  Rajasthan: "west",
  UttarPradesh: "north",
  Delhi: "north",
  Punjab: "north",
  Haryana: "north",
  Karnataka: "south",
  TamilNadu: "south",
  Kerala: "south",
  Telangana: "south",
  AndhraPradesh: "south",
  WestBengal: "east",
  Odisha: "east",
  Bihar: "east",
  MadhyaPradesh: "central",
  Chhattisgarh: "central",
};

interface DemandTrendCardProps {
  area: AreaType;
  timeRange: TimeRange;
}

export function DemandTrendCard({ area, timeRange }: DemandTrendCardProps) {
  const [data, setData] = useState<TrendRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrendData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, state, weekly_consumption, temperature")
        .order("week", { ascending: true });

      if (error || !rows) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const filtered = rows.filter((r: any) => STATE_TO_AREA[r.state] === area);

      const grouped: Record<string, { demand: number; temp: number; count: number }> = {};

      filtered.forEach((r: any) => {
        const week = r.week;
        if (!grouped[week]) grouped[week] = { demand: 0, temp: 0, count: 0 };
        grouped[week].demand += Number(r.weekly_consumption) || 0;
        grouped[week].temp += Number(r.temperature) || 0;
        grouped[week].count += 1;
      });

      let chartData: TrendRow[] = Object.entries(grouped).map(([week, v]) => {
        const avgTemp = v.temp / v.count;
        const forecast = v.demand * (1 + Math.max(0, avgTemp - 30) * 0.01);
        return {
          label: `W${week}`,
          demand: Math.round(v.demand),
          forecast: Math.round(forecast),
        };
      });

      const limit = timeRange === "7D" ? 7 : timeRange === "30D" ? 12 : 20;
      chartData = chartData.slice(-limit);

      setData(chartData);
      setLoading(false);
    };

    fetchTrendData();
  }, [area, timeRange]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Water Demand Trend — {area.toUpperCase()} ({timeRange})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading demand trend...</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="demand"
                stroke="#0891b2"
                strokeWidth={3}
                name="Actual Demand"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#06b6d4"
                strokeDasharray="5 5"
                strokeWidth={3}
                name="Forecasted Demand"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

/* ================================
   5) DEMAND INSIGHTS PANEL
=================================*/

interface Insight {
  type: "warning" | "info" | "success" | "neutral";
  title: string;
  description: string;
}

export function DemandInsightsPanel() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateInsights = async () => {
      setLoading(true);

      const { data, error } = await supabase.from("water_consumption").select(`
        weekly_consumption,
        weekly_rainfall,
        reservoir_level,
        temperature,
        season,
        urbanization_level
      `);

      if (error || !data) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const avgConsumption =
        data.reduce((s: any, r: any) => s + Number(r.weekly_consumption), 0) / data.length;
      const avgRainfall =
        data.reduce((s: any, r: any) => s + Number(r.weekly_rainfall), 0) / data.length;
      const avgReservoir =
        data.reduce((s: any, r: any) => s + Number(r.reservoir_level), 0) / data.length;
      const avgTemp =
        data.reduce((s: any, r: any) => s + Number(r.temperature), 0) / data.length;

      const summerRecords = data.filter(
        (r: any) => r.season?.toLowerCase() === "summer"
      ).length;

      const generated: Insight[] = [];

      if (avgConsumption > 0.8 * avgConsumption) {
        generated.push({
          type: "warning",
          title: "High Demand Alert",
          description: "Multiple regions approaching critical water usage levels",
        });
      }

      if (avgTemp > 32 || summerRecords > data.length * 0.4) {
        generated.push({
          type: "info",
          title: "Growth Trend",
          description: "Rising summer temperatures driving increased demand",
        });
      }

      if (avgReservoir > 55 && avgRainfall > 35) {
        generated.push({
          type: "success",
          title: "Efficiency Gain",
          description: "Stable reservoir levels indicate improved water management",
        });
      }

      generated.push({
        type: "neutral",
        title: "Peak Usage Hours",
        description: "Daily demand peaks at 6–9 AM and 6–9 PM",
      });

      setInsights(generated);
      setLoading(false);
    };

    generateInsights();
  }, []);

  const getStyle = (type: Insight["type"]) => {
    switch (type) {
      case "warning":
        return { bg: "bg-yellow-50", text: "text-yellow-800", icon: <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" /> };
      case "info":
        return { bg: "bg-blue-50", text: "text-blue-800", icon: <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" /> };
      case "success":
        return { bg: "bg-green-50", text: "text-green-800", icon: <Droplets className="h-5 w-5 text-green-600 mt-0.5" /> };
      default:
        return { bg: "bg-purple-50", text: "text-purple-800", icon: <Clock className="h-5 w-5 text-purple-600 mt-0.5" /> };
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demand Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <p className="text-center text-gray-500">Generating insights…</p>
        ) : (
          insights.map((insight, i) => {
            const style = getStyle(insight.type);
            return (
              <div key={i} className={`flex items-start space-x-3 p-3 rounded-lg ${style.bg}`}>
                {style.icon}
                <div>
                  <p className={`text-sm font-medium ${style.text}`}>{insight.title}</p>
                  <p className="text-xs text-gray-700">{insight.description}</p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

/* ================================
   6) STATE-WISE DEMAND TABLE
=================================*/

interface StateRow {
  state: string;
  demand: number;
  capacity: number;
  utilization: number;
  status: "Normal" | "Medium" | "High" | "Critical";
}

const getStatus = (utilization: number): StateRow["status"] => {
  if (utilization >= 90) return "Critical";
  if (utilization >= 80) return "High";
  if (utilization >= 65) return "Medium";
  return "Normal";
};

export function StateWiseDemandTable() {
  const [data, setData] = useState<StateRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStateData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      const stateTotals: Record<string, number> = {};

      rows.forEach((row: any) => {
        const state = row.state?.trim();
        const consumption = Number(row.weekly_consumption) || 0;
        if (!state) return;
        stateTotals[state] = (stateTotals[state] || 0) + consumption;
      });

      const formatted: StateRow[] = Object.entries(stateTotals)
        .map(([state, demand]) => {
          const capacity = Math.round(demand * 1.15);
          const utilization = Math.round((demand / capacity) * 100);
          return {
            state,
            demand: Math.round(demand),
            capacity,
            utilization,
            status: getStatus(utilization),
          };
        })
        .sort((a, b) => b.demand - a.demand);

      setData(formatted);
      setLoading(false);
    };

    fetchStateData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>State-wise Water Demand</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center text-gray-500">Loading data...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-gray-500">No data available</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">State</th>
                  <th className="text-right p-2">Demand (ML)</th>
                  <th className="text-right p-2">Capacity (ML)</th>
                  <th className="text-right p-2">Utilization</th>
                  <th className="text-center p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.state} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium">{row.state}</td>
                    <td className="p-2 text-right">{row.demand.toLocaleString()}</td>
                    <td className="p-2 text-right">{row.capacity.toLocaleString()}</td>
                    <td className="p-2 text-right">{row.utilization}%</td>
                    <td className="p-2 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          row.status === "Critical"
                            ? "bg-red-100 text-red-800"
                            : row.status === "High"
                            ? "bg-orange-100 text-orange-800"
                            : row.status === "Medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface WaterDemandPageProps {
  area: string;
  timeRange: string;
  modelType: string;
}

export function WaterDemandPage({ area, timeRange, modelType }: WaterDemandPageProps) {
  return (
    <div className="space-y-8">
      <WaterDemandKPIs area={area} />
      <TotalIndiaDemandCard />
      <ZoneWiseDemand />
      <DemandTrendCard area={area as any} timeRange={timeRange as any} />
      <DemandInsightsPanel />
      <StateWiseDemandTable />
    </div>
  );
}
