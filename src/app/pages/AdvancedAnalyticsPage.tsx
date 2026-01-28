import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";
import { supabase } from "../../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

/* ================= TYPES ================= */

interface AdvancedAnalyticsPageProps {
  area: string;
  modelType: string;
}

interface PieData { name: string; value: number; }
interface SectorData { name: string; value: number; }
interface ChartData { month: string; consumption: number; rainfall: number; }
interface AreaData { area: string; consumption: number; target: number; }
interface SeasonalData { season: string; demand: number; }
interface ComparisonRow { category: string; current: number; previous: number; }

/* ================= CONSTANTS ================= */

const COLORS1 = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];
const COLORS2 = ["#2563eb", "#dc2626", "#16a34a"];

const STATE_TO_AREA: Record<string, string> = {
  "Maharashtra": "West",
  "Gujarat": "West",
  "Rajasthan": "West",
  "Goa": "West",
  "Uttar Pradesh": "North",
  "Delhi": "North",
  "Punjab": "North",
  "Haryana": "North",
  "Uttarakhand": "North",
  "Himachal Pradesh": "North",
  "Andhra Pradesh": "South",
  "Telangana": "South",
  "Karnataka": "South",
  "Tamil Nadu": "South",
  "Kerala": "South",
  "West Bengal": "East",
  "Odisha": "East",
  "Bihar": "East",
  "Jharkhand": "East",
  "Assam": "East",
  "Madhya Pradesh": "Central",
  "Chhattisgarh": "Central",
};

/* ================= COMPONENTS ================= */

/* --- Usage Distribution Pie --- */
export function UsageDistributionPie() {
  const [data, setData] = useState<PieData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsageByArea = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error || !rows) return setLoading(false);

      const totals: Record<string, number> = {};
      rows.forEach((r: any) => {
        const area = STATE_TO_AREA[r.state?.trim()] ?? "Other";
        totals[area] = (totals[area] || 0) + (Number(r.weekly_consumption) || 0);
      });

      const total = Object.values(totals).reduce((a, b) => a + b, 0);
      if (!total) return setLoading(false);

      const formatted = Object.entries(totals).map(([area, val]) => ({
        name: area,
        value: Math.round((val / total) * 100),
      }));

      setData(formatted);
      setLoading(false);
    };

    fetchUsageByArea();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">Usage Distribution by Area (%)</h3>
      {loading ? <p className="text-center text-gray-500">Loading...</p> :
      data.length === 0 ? <p className="text-center text-gray-500">No data</p> :
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={110}
            label={({ name, value }) => `${name}: ${value}%`}>
            {data.map((_, i) => <Cell key={i} fill={COLORS1[i % COLORS1.length]} />)}
          </Pie>
          <Tooltip formatter={(v) => `${v}%`} />
        </PieChart>
      </ResponsiveContainer>}
    </div>
  );
}

/* --- Water Demand by Sector Pie --- */
export function WaterDemandBySectorPie() {
  const [data, setData] = useState<SectorData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSectorData = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("weekly_consumption, industrial_index, urbanization_level, season");

      if (error || !rows) return setLoading(false);

      let domestic = 0, industrial = 0, agriculture = 0;

      rows.forEach((row: any) => {
        const consumption = Number(row.weekly_consumption) || 0;
        const indIndex = Number(row.industrial_index) || 0;
        const urb = Number(row.urbanization_level) || 0;
        const season = row.season?.toLowerCase();

        industrial += consumption * (indIndex / 100);
        domestic += consumption * (urb / 100);
        agriculture += consumption * (season === "summer" || season === "monsoon" ? 0.35 : 0.2);
      });

      const total = domestic + industrial + agriculture;
      if (!total) return setLoading(false);

      setData([
        { name: "Domestic", value: Math.round((domestic / total) * 100) },
        { name: "Industrial", value: Math.round((industrial / total) * 100) },
        { name: "Agriculture", value: Math.round((agriculture / total) * 100) },
      ]);
      setLoading(false);
    };

    fetchSectorData();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">Water Demand by Sector (%)</h3>
      {loading ? <p className="text-center text-gray-500">Loading...</p> :
      data.length === 0 ? <p className="text-center text-gray-500">No data</p> :
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={110}
            label={({ name, value }) => `${name}: ${value}%`}>
            {data.map((_, i) => <Cell key={i} fill={COLORS2[i % COLORS2.length]} />)}
          </Pie>
          <Tooltip formatter={(v) => `${v}%`} />
        </PieChart>
      </ResponsiveContainer>}
    </div>
  );
}

/* --- Consumption vs Rainfall Dual Chart --- */
export function ConsumptionRainfallDualChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, weekly_consumption, weekly_rainfall");

      if (error || !rows) return setLoading(false);

      const map: Record<string, { consumption: number; rainfall: number }> = {};

      rows.forEach((row: any) => {
        const month = new Date(row.week).toLocaleString("default", { month: "short" });
        map[month] ??= { consumption: 0, rainfall: 0 };
        map[month].consumption += Number(row.weekly_consumption) || 0;
        map[month].rainfall += Number(row.weekly_rainfall) || 0;
      });

      setData(Object.entries(map).map(([m, v]) => ({
        month: m,
        consumption: Math.round(v.consumption),
        rainfall: Math.round(v.rainfall),
      })));
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">Consumption vs Rainfall (Monthly)</h3>
      {loading ? <p className="text-center text-gray-500">Loading...</p> :
      data.length === 0 ? <p className="text-center text-gray-500">No data</p> :
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis yAxisId="left" label={{ value: "Consumption", angle: -90, position: "insideLeft" }} />
          <YAxis yAxisId="right" orientation="right" label={{ value: "Rainfall", angle: 90, position: "insideRight" }} />
          <Tooltip />
          <Line yAxisId="left" type="monotone" dataKey="consumption" stroke="#2563eb" strokeWidth={3} />
          <Line yAxisId="right" type="monotone" dataKey="rainfall" stroke="#16a34a" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>}
    </div>
  );
}

/* --- Area Wise Consumption Bar --- */
export function AreaWiseConsumptionBar() {
  const [data, setData] = useState<AreaData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAreaConsumption = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption");

      if (error || !rows) return setLoading(false);

      const totals: Record<string, number> = {};
      rows.forEach((r: any) => {
        const area = STATE_TO_AREA[r.state] ?? "Other";
        totals[area] = (totals[area] || 0) + (Number(r.weekly_consumption) || 0);
      });

      setData(Object.entries(totals).map(([area, val]) => ({
        area,
        consumption: Math.round(val),
        target: Math.round(val * 1.15),
      })));
      setLoading(false);
    };

    fetchAreaConsumption();
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Area-wise Water Consumption</CardTitle></CardHeader>
      <CardContent>
        {loading ? <p className="text-center text-gray-500">Loading...</p> :
        data.length === 0 ? <p className="text-center text-gray-500">No data</p> :
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="area" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="consumption" fill="#0891b2" name="Current" />
            <Bar dataKey="target" fill="#e2e8f0" name="Target" />
          </BarChart>
        </ResponsiveContainer>}
      </CardContent>
    </Card>
  );
}

/* --- Seasonal Demand Bar --- */
export function SeasonalDemandBar() {
  const [data, setData] = useState<SeasonalData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSeasonal = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption_analytics")

        .select("season, weekly_consumption");

      if (error || !rows) return setLoading(false);

      const totals: Record<string, number> = {};
      rows.forEach((r: any) => {
        if (!r.season) return;
        totals[r.season] = (totals[r.season] || 0) + (Number(r.weekly_consumption) || 0);
      });

      setData(Object.entries(totals).map(([season, demand]) => ({
        season,
        demand: Math.round(demand),
      })));
      setLoading(false);
    };

    fetchSeasonal();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow p-6 h-80">
      <h3 className="text-lg font-semibold mb-4">Seasonal Water Demand</h3>
      {loading ? <p className="text-center text-gray-500">Loading...</p> :
      data.length === 0 ? <p className="text-center text-gray-500">No data</p> :
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="season" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="demand" fill="#f59e0b" />
        </BarChart>
      </ResponsiveContainer>}
    </div>
  );
}

/* --- Usage Comparison (Current vs Previous) --- */
export function UsageComparisonBar() {
  const [data, setData] = useState<ComparisonRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComparison = async () => {
      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("week, weekly_consumption, industrial_index, urbanization_level, season")
        .order("week", { ascending: true });

      if (error || !rows || rows.length < 8) return setLoading(false);

      const prev = rows.slice(-8, -4);
      const curr = rows.slice(-4);

      const sumPeriod = (period: typeof rows) => {
        let r=0, i=0, a=0, c=0;
        period.forEach((p: any) => {
          const cons = Number(p.weekly_consumption) || 0;
          const ind = cons * ((Number(p.industrial_index)||0)/100);
          const res = cons * ((Number(p.urbanization_level)||0)/100);
          const agri = p.season?.toLowerCase() === "summer" || p.season?.toLowerCase() === "monsoon" ? cons*0.35 : cons*0.2;
          const used = ind + res + agri;

          i+=ind; r+=res; a+=agri; c+=Math.max(cons-used,0);
        });
        return { Residential:r, Industrial:i, Agricultural:a, Commercial:c };
      };

      const tPrev = sumPeriod(prev);
      const tCurr = sumPeriod(curr);

      setData([
        { category:"Residential", previous:tPrev.Residential, current:tCurr.Residential },
        { category:"Commercial", previous:tPrev.Commercial, current:tCurr.Commercial },
        { category:"Industrial", previous:tPrev.Industrial, current:tCurr.Industrial },
        { category:"Agricultural", previous:tPrev.Agricultural, current:tCurr.Agricultural },
      ]);

      setLoading(false);
    };

    fetchComparison();
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Usage Comparison (Current vs Previous)</CardTitle></CardHeader>
      <CardContent>
        {loading ? <p className="text-center text-gray-500">Loading...</p> :
        data.length === 0 ? <p className="text-center text-gray-500">Not enough data</p> :
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="current" fill="#0891b2" name="Current" />
            <Bar dataKey="previous" fill="#06b6d4" name="Previous" />
          </BarChart>
        </ResponsiveContainer>}
      </CardContent>
    </Card>
  );
}

/* ================= PAGE WRAPPER ================= */

export function AdvancedAnalyticsPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <UsageDistributionPie />
      <WaterDemandBySectorPie />
      <ConsumptionRainfallDualChart />
      <AreaWiseConsumptionBar />
      <SeasonalDemandBar />
      <UsageComparisonBar />
    </div>
  );
}
