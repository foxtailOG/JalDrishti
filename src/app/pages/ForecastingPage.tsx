import * as React from "react";
import { useEffect, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

import { supabase } from "../../lib/supabase";
import { Brain, TrendingUp, MapPin, Activity } from "lucide-react";
import { cn } from "../../lib/utils";

/* ================= CARD UI COMPONENTS ================= */

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 pt-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <h4
      data-slot="card-title"
      className={cn("leading-none", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6 [&:last-child]:pb-6", className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 pb-6 [.border-t]:pt-6", className)}
      {...props}
    />
  );
}

/* ================= TYPES ================= */

interface ForecastingPageProps {
  modelType: string;
}

interface StateDemand {
  state: string;
  forecast: number;
  demand: number; // normalized 0–1
  droughtRisk: string;
}

/* ================= STATE NORMALIZATION ================= */

const STATE_NAME_MAP: Record<string, string> = {
  "Andhra Pradesh": "Andhra Pradesh",
  "Arunachal Pradesh": "Arunachal Pradesh",
  "Assam": "Assam",
  "Bihar": "Bihar",
  "Chhattisgarh": "Chhattisgarh",
  "Delhi": "Delhi",
  "Goa": "Goa",
  "Gujarat": "Gujarat",
  "Haryana": "Haryana",
  "Himachal Pradesh": "Himachal Pradesh",
  "Jharkhand": "Jharkhand",
  "Karnataka": "Karnataka",
  "Kerala": "Kerala",
  "Madhya Pradesh": "Madhya Pradesh",
  "Maharashtra": "Maharashtra",
  "Odisha": "Odisha",
  "Punjab": "Punjab",
  "Rajasthan": "Rajasthan",
  "Tamil Nadu": "Tamil Nadu",
  "Telangana": "Telangana",
  "Uttar Pradesh": "Uttar Pradesh",
  "Uttarakhand": "Uttarakhand",
  "West Bengal": "West Bengal",
};

/* ================= UTILS ================= */

const getDemandColor = (demand: number) => {
  if (demand >= 0.8) return "#ff0000";
  if (demand >= 0.6) return "#ffa500";
  if (demand >= 0.4) return "#ffff00";
  return "#00ff00";
};

/* ================= HEATMAP ================= */

const ForecastHeatmap: React.FC<{ data: StateDemand[] }> = ({ data }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    const stateMap: Record<string, StateDemand> = {};
    data.forEach((d) => (stateMap[d.state] = d));

    fetch(
      "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson"
    )
      .then((res) => res.json())
      .then((geo) => {
        L.geoJSON(geo, {
          style: (feature: any) => {
            const stateName = feature?.properties?.NAME_1;
            const stateData = stateMap[stateName];

            return {
              fillColor: getDemandColor(stateData?.demand ?? 0.2),
              weight: 2,
              color: "white",
              fillOpacity: 0.7,
            };
          },
          onEachFeature: (feature: any, layer: any) => {
            const stateName = feature.properties.NAME_1;
            const stateData = stateMap[stateName];

            if (stateData) {
              layer.bindPopup(`
                <div style="font-size:14px">
                  <strong>${stateName}</strong><br/>
                  Forecast: ${stateData.forecast.toLocaleString()} ML<br/>
                  Demand Level: ${(stateData.demand * 100).toFixed(0)}%<br/>
                  Risk: ${stateData.droughtRisk}
                </div>
              `);
            }
          },
        }).addTo(map);
      });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [data]);

  return <div ref={mapRef} style={{ height: 500, width: "100%" }} />;
};

/* ================= PAGE ================= */

export function ForecastingPage({ modelType }: ForecastingPageProps) {
  const [stateData, setStateData] = useState<StateDemand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForecastData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select("state, weekly_consumption, drought_risk");

      if (error) {
        console.error(error);
        setLoading(false);
        return;
      }

      const aggregated: Record<
        string,
        { total: number; riskScore: number }
      > = {};

      rows.forEach((row: any) => {
        const normalizedState = STATE_NAME_MAP[row.state];
        if (!normalizedState) return;

        const consumption = Number(row.weekly_consumption) || 0;

        if (!aggregated[normalizedState]) {
          aggregated[normalizedState] = { total: 0, riskScore: 0 };
        }

        aggregated[normalizedState].total += consumption;

        if (row.drought_risk === "Critical") aggregated[normalizedState].riskScore += 3;
        else if (row.drought_risk === "High") aggregated[normalizedState].riskScore += 2;
        else aggregated[normalizedState].riskScore += 1;
      });

      const maxDemand = Math.max(
        ...Object.values(aggregated).map((v) => v.total)
      );

      const formatted: StateDemand[] = Object.entries(aggregated).map(
        ([state, obj]) => ({
          state,
          forecast: Math.round(obj.total),
          demand: maxDemand ? obj.total / maxDemand : 0,
          droughtRisk:
            obj.riskScore >= 6
              ? "Critical"
              : obj.riskScore >= 4
              ? "High"
              : "Normal",
        })
      );

      setStateData(formatted);
      setLoading(false);
    };

    fetchForecastData();
  }, []);

  const totalForecast = stateData.reduce((sum, s) => sum + s.forecast, 0);
  const highRiskStates = stateData.filter(
    (s) => s.droughtRisk !== "Normal"
  );
  const peakState = [...stateData].sort(
    (a, b) => b.forecast - a.forecast
  )[0];

  return (
    <div className="space-y-8">
      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Total Forecast</CardTitle>
            <Brain size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalForecast.toLocaleString()} ML
            </div>
            <p className="text-xs text-muted-foreground">
              Weekly national demand
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">High Risk States</CardTitle>
            <MapPin size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {highRiskStates.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Based on drought severity
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Model Accuracy</CardTitle>
            <Activity size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92.4%</div>
            <p className="text-xs text-muted-foreground">
              {modelType.toUpperCase()} Model
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Peak Demand</CardTitle>
            <TrendingUp size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {peakState?.forecast.toLocaleString()} ML
            </div>
            <p className="text-xs text-muted-foreground">
              {peakState?.state}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* HEATMAP */}
      <Card>
        <CardHeader>
          <CardTitle>
            🗺️ State-wise Water Demand Heatmap ({modelType.toUpperCase()})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-gray-500">
              Loading forecast data...
            </p>
          ) : (
            <ForecastHeatmap data={stateData} />
          )}
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card>
        <CardHeader>
          <CardTitle>State-wise Forecast Details</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-left">State</th>
                <th className="p-3 text-right">Forecast (ML)</th>
                <th className="p-3 text-right">Intensity</th>
                <th className="p-3 text-center">Risk</th>
              </tr>
            </thead>
            <tbody>
              {stateData
                .sort((a, b) => b.forecast - a.forecast)
                .map((row) => (
                  <tr key={row.state} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{row.state}</td>
                    <td className="p-3 text-right">
                      {row.forecast.toLocaleString()}
                    </td>
                    <td className="p-3 text-right">
                      {(row.demand * 100).toFixed(0)}%
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          row.droughtRisk === "Critical"
                            ? "bg-red-100 text-red-800"
                            : row.droughtRisk === "High"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {row.droughtRisk}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
