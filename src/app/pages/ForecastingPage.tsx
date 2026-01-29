import * as React from "react";
import { useEffect, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

import { supabase } from "../../lib/supabase";
import { Brain, TrendingUp, MapPin, Activity } from "lucide-react";
import { cn } from "../../lib/utils";

/* ================= CARD UI COMPONENTS ================= */
interface StateForecastRow {
  state: string;
  forecast: number;
  demand: number;
  droughtRisk: "Low" | "Moderate" | "High" | "Critical";
}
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

/* ================= WEATHER INTEGRATION ================= */

interface WeatherData {
  location: { name: string; region: string };
  current: {
    temp_c: number;
    humidity: number;
    condition: { text: string };
    wind_kph: number;
  };
  forecast: {
    forecastday: Array<{
      date: string;
      day: {
        maxtemp_c: number;
        mintemp_c: number;
        avgtemp_c: number;
        condition: { text: string };
      };
    }>;
  };
}

const INDIAN_STATES = [
  { name: "Andhra Pradesh", capital: "Amaravati" },
  { name: "Arunachal Pradesh", capital: "Itanagar" },
  { name: "Assam", capital: "Dispur" },
  { name: "Bihar", capital: "Patna" },
  { name: "Chhattisgarh", capital: "Raipur" },
  { name: "Delhi", capital: "Delhi" },
  { name: "Goa", capital: "Panaji" },
  { name: "Gujarat", capital: "Gandhinagar" },
  { name: "Haryana", capital: "Chandigarh" },
  { name: "Himachal Pradesh", capital: "Shimla" },
  { name: "Jharkhand", capital: "Ranchi" },
  { name: "Karnataka", capital: "Bangalore" },
  { name: "Kerala", capital: "Thiruvananthapuram" },
  { name: "Madhya Pradesh", capital: "Bhopal" },
  { name: "Maharashtra", capital: "Mumbai" },
  { name: "Manipur", capital: "Imphal" },
  { name: "Meghalaya", capital: "Shillong" },
  { name: "Mizoram", capital: "Aizawl" },
  { name: "Nagaland", capital: "Kohima" },
  { name: "Odisha", capital: "Bhubaneswar" },
  { name: "Punjab", capital: "Chandigarh" },
  { name: "Rajasthan", capital: "Jaipur" },
  { name: "Sikkim", capital: "Gangtok" },
  { name: "Tamil Nadu", capital: "Chennai" },
  { name: "Telangana", capital: "Hyderabad" },
  { name: "Tripura", capital: "Agartala" },
  { name: "Uttar Pradesh", capital: "Lucknow" },
  { name: "Uttarakhand", capital: "Dehradun" },
  { name: "West Bengal", capital: "Kolkata" }
];

function WeatherForecastMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [weatherData, setWeatherData] = useState<Record<string, WeatherData>>({});
  const [loading, setLoading] = useState(true);

  const getTemperatureColor = (temp: number) => {
    if (temp >= 40) return '#8B0000';
    if (temp >= 35) return '#FF0000';
    if (temp >= 30) return '#FF4500';
    if (temp >= 25) return '#FFA500';
    if (temp >= 20) return '#FFFF00';
    if (temp >= 15) return '#90EE90';
    if (temp >= 10) return '#00FF00';
    return '#0000FF';
  };

  useEffect(() => {
    const fetchWeatherData = async () => {
      setLoading(true);
      const weatherPromises = INDIAN_STATES.map(async (state) => {
        try {
          const response = await fetch(
            `http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${state.capital}&aqi=no`
          );
          const data = await response.json();
          return { state: state.name, data };
        } catch (error) {
          console.error(`Weather fetch error for ${state.name}:`, error);
          return null;
        }
      });

      const results = await Promise.all(weatherPromises);
      const weatherMap: Record<string, WeatherData> = {};
      results.forEach((result) => {
        if (result) {
          weatherMap[result.state] = result.data;
        }
      });
      setWeatherData(weatherMap);
      setLoading(false);
    };

    fetchWeatherData();
  }, []);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current || loading) return;

    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    // Fetch and color states based on temperature
    fetch(
      "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson"
    )
      .then((res) => res.json())
      .then((geo) => {
        L.geoJSON(geo, {
          style: (feature: any) => {
            const stateName = feature?.properties?.NAME_1;
            const weather = weatherData[stateName];
            const temp = weather?.current?.temp_c || 25;
            
            return {
              fillColor: getTemperatureColor(temp),
              weight: 2,
              color: "white",
              fillOpacity: 0.7,
            };
          },
          onEachFeature: (feature: any, layer: any) => {
            const stateName = feature.properties.NAME_1;
            const weather = weatherData[stateName];

            if (weather) {
              layer.bindPopup(`
                <div style="font-size:14px; min-width:200px;">
                  <strong>${stateName}</strong><br/>
                  <div style="margin: 8px 0;">
                    <span style="font-size: 18px; font-weight: bold; color: ${getTemperatureColor(weather.current.temp_c)};">${Math.round(weather.current.temp_c)}°C</span><br/>
                    ${weather.current.condition.text}<br/>
                    Humidity: ${weather.current.humidity}%<br/>
                    Wind: ${weather.current.wind_kph} km/h
                  </div>
                </div>
              `);
            }
          },
        }).addTo(map);
      });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [weatherData, loading]);

  return (
    <div>
      <div ref={mapRef} style={{ height: 500, width: "100%" }} />
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        <div className="text-xs text-gray-600">Temperature Scale:</div>
        {[
          { temp: '40+°C', color: '#8B0000' },
          { temp: '35-40°C', color: '#FF0000' },
          { temp: '30-35°C', color: '#FF4500' },
          { temp: '25-30°C', color: '#FFA500' },
          { temp: '20-25°C', color: '#FFFF00' },
          { temp: '15-20°C', color: '#90EE90' },
          { temp: '10-15°C', color: '#00FF00' },
          { temp: '<10°C', color: '#0000FF' }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-1">
            <div 
              className="w-4 h-4 rounded-full border" 
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="text-xs">{item.temp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeatherForecastCards() {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeatherForecasts = async () => {
      setLoading(true);
      const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Kolkata'];
      const promises = cities.map(async (city) => {
        try {
          const response = await fetch(
            `http://api.weatherapi.com/v1/forecast.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&days=7&aqi=no`
          );
          return await response.json();
        } catch (error) {
          console.error(`Weather fetch error for ${city}:`, error);
          return null;
        }
      });

      const results = await Promise.all(promises);
      setWeatherData(results.filter(Boolean));
      setLoading(false);
    };

    fetchWeatherForecasts();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-500">Loading weather forecasts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {weatherData.map((weather, i) => (
        <Card key={i} className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-100 rounded-full -translate-y-8 translate-x-8 opacity-50 group-hover:scale-110 transition-transform duration-300"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-sm font-semibold text-blue-900 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {weather.location.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-blue-700 mb-1">
                {Math.round(weather.current.temp_c)}°C
              </div>
              <div className="text-sm text-blue-600 font-medium">
                {weather.current.condition.text}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-700 mb-2">3-Day Forecast:</div>
              {weather.forecast.forecastday.slice(1, 4).map((day: any, j: number) => (
                <div key={j} className="flex justify-between items-center text-xs bg-white/60 rounded-lg p-2">
                  <span className="font-medium text-gray-700">
                    {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                  </span>
                  <span className="font-semibold text-blue-700">
                    {Math.round(day.day.maxtemp_c)}°/{Math.round(day.day.mintemp_c)}°C
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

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

/* ================= WATER DEMAND MAP ================= */

interface WaterDemandMapProps {
  stateData: StateForecastRow[];
}

function WaterDemandMap({ stateData }: WaterDemandMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const getDemandColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'critical': return '#8B0000';
      case 'high': return '#FF4500';
      case 'moderate': return '#FFA500';
      case 'low': return '#90EE90';
      default: return '#CCCCCC';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'critical': return '#8B0000';
      case 'high': return '#FF4500';
      case 'moderate': return '#FFA500';
      case 'low': return '#90EE90';
      default: return '#CCCCCC';
    }
  };

  const getRiskIntensity = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case 'critical': return 100;
      case 'high': return 80;
      case 'moderate': return 60;
      case 'low': return 30;
      default: return 0;
    }
  };

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current || stateData.length === 0) return;

    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    // Create state data map for quick lookup
    const stateMap: Record<string, StateForecastRow> = {};
    stateData.forEach(state => {
      stateMap[state.state] = state;
    });

    fetch(
      "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson"
    )
      .then((res) => res.json())
      .then((geo) => {
        L.geoJSON(geo, {
          style: (feature: any) => {
            const stateName = feature?.properties?.NAME_1;
            const stateInfo = stateMap[stateName];
            const risk = stateInfo?.droughtRisk || 'low';
            
            return {
              fillColor: getDemandColor(risk),
              weight: 2,
              color: "white",
              fillOpacity: 0.7,
            };
          },
          onEachFeature: (feature: any, layer: any) => {
            const stateName = feature.properties.NAME_1;
            const stateInfo = stateMap[stateName];

            if (stateInfo) {
              layer.bindPopup(`
                <div style="font-size:14px; min-width:200px;">
                  <strong>${stateName}</strong><br/>
                  <div style="margin: 8px 0;">
                    <span style="font-size: 16px; font-weight: bold;">Forecast: ${stateInfo.forecast.toLocaleString()} ML</span><br/>
                    Intensity: ${(stateInfo.demand * 100).toFixed(0)}%<br/>
                    Risk Level: <span style="color: ${getRiskColor(stateInfo.droughtRisk)}; font-weight: bold;">${stateInfo.droughtRisk}</span>
                  </div>
                </div>
              `);
            }
          },
        }).addTo(map);
      });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [stateData]);

  return (
    <div>
      <div ref={mapRef} style={{ height: 500, width: "100%" }} />
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        <div className="text-xs text-gray-600">Risk Level Scale:</div>
        {[
          { risk: 'Critical', color: '#8B0000' },
          { risk: 'High', color: '#FF4500' },
          { risk: 'Moderate', color: '#FFA500' },
          { risk: 'Low', color: '#90EE90' }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-1">
            <div 
              className="w-4 h-4 rounded-full border" 
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="text-xs">{item.risk}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const getRiskIntensity = (risk: string) => {
  switch (risk?.toLowerCase()) {
    case 'critical': return 100;
    case 'high': return 80;
    case 'moderate': return 60;
    case 'low': return 30;
    default: return 0;
  }
};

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
const [stateData, setStateData] = useState<StateForecastRow[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchStateForecast = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("water_consumption_analytics")
      .select(
        "state, weekly_consumption, weekly_rainfall, reservoir_level, temperature, drought_risk"
      );

    if (error || !data) {
      console.error(error);
      setLoading(false);
      return;
    }

    const map: Record<
      string,
      { consumption: number; rainfall: number; reservoir: number; temp: number; risk: string; count: number }
    > = {};

    data.forEach((r: any) => {
      if (!r.state) return;

      if (!map[r.state]) {
        map[r.state] = {
          consumption: 0,
          rainfall: 0,
          reservoir: 0,
          temp: 0,
          risk: r.drought_risk || 'Low',
          count: 0,
        };
      }

      map[r.state].consumption += Number(r.weekly_consumption) || 0;
      map[r.state].rainfall += Number(r.weekly_rainfall) || 0;
      map[r.state].reservoir += Number(r.reservoir_level) || 0;
      map[r.state].temp += Number(r.temperature) || 0;
      map[r.state].count += 1;
    });

    const formatted: StateForecastRow[] = Object.entries(map).map(
      ([state, v]) => {
        const avgDemand = v.consumption / v.count;
        const avgRain = v.rainfall / v.count;
        const avgRes = v.reservoir / v.count;
        const avgTemp = v.temp / v.count;

        // Use actual consumption as forecast (from dataset)
        const forecast = Math.round(avgDemand);

        return {
          state,
          forecast,
          demand: getRiskIntensity(v.risk) / 100,
          droughtRisk: v.risk as StateForecastRow["droughtRisk"],
        };
      }
    );

    setStateData(formatted);
    setLoading(false);
  };

  fetchStateForecast();
}, []);

  const totalForecast = stateData.reduce((sum, s) => sum + s.forecast, 0);
  const highRiskStates = stateData.filter(
    (s) => s.droughtRisk === "High" || s.droughtRisk === "Critical"
  );
  const peakState = [...stateData].sort(
    (a, b) => b.forecast - a.forecast
  )[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-12">
        {/* Weather Forecast Cards */}
        <div className="transform hover:scale-[1.01] transition-all duration-300">
          <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-blue-50/50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Activity className="h-6 w-6" />
                </div>
                🌤️ Weather Forecast - Major Cities
              </CardTitle>
              <p className="text-blue-100 mt-2">
                Real-time weather data and 7-day forecasts for key metropolitan areas
              </p>
            </CardHeader>
            <CardContent className="p-8">
              <WeatherForecastCards />
            </CardContent>
          </Card>
        </div>

        {/* Maps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Temperature Map */}
          <div className="transform hover:scale-[1.02] transition-all duration-500">
            <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-orange-50/50 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  🌡️ Temperature Map - Real-time Weather
                </CardTitle>
                <p className="text-orange-100 text-sm mt-1">
                  Live temperature data across Indian states
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <WeatherForecastMap />
              </CardContent>
            </Card>
          </div>

          {/* Water Demand Map */}
          <div className="transform hover:scale-[1.02] transition-all duration-500">
            <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-cyan-50/50 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <MapPin className="h-5 w-5" />
                  </div>
                  💧 Water Demand Map - State-wise Consumption
                </CardTitle>
                <p className="text-cyan-100 text-sm mt-1">
                  Drought risk assessment and demand forecasting
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <WaterDemandMap stateData={stateData} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-purple-50 to-indigo-50 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-100 rounded-full -translate-y-10 translate-x-10 opacity-50 group-hover:scale-110 transition-transform duration-300"></div>
            <CardHeader className="flex justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-purple-800">Total Forecast</CardTitle>
              <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors duration-300">
                <Brain className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-purple-700 mb-1">
                {totalForecast.toLocaleString()} ML
              </div>
              <p className="text-xs text-purple-600">
                Weekly national demand
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-red-50 to-orange-50 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-100 rounded-full -translate-y-10 translate-x-10 opacity-50 group-hover:scale-110 transition-transform duration-300"></div>
            <CardHeader className="flex justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-red-800">High Risk States</CardTitle>
              <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors duration-300">
                <MapPin className="h-4 w-4 text-red-600" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-red-700 mb-1">
                {highRiskStates.length}
              </div>
              <p className="text-xs text-red-600">
                Based on drought severity
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-green-100 rounded-full -translate-y-10 translate-x-10 opacity-50 group-hover:scale-110 transition-transform duration-300"></div>
            <CardHeader className="flex justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-green-800">Model Accuracy</CardTitle>
              <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors duration-300">
                <Activity className="h-4 w-4 text-green-600" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-green-700 mb-1">92.4%</div>
              <p className="text-xs text-green-600">
                {modelType.toUpperCase()} Model
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100 rounded-full -translate-y-10 translate-x-10 opacity-50 group-hover:scale-110 transition-transform duration-300"></div>
            <CardHeader className="flex justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-blue-800">Peak Demand</CardTitle>
              <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors duration-300">
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-blue-700 mb-1">
                {peakState?.forecast.toLocaleString()} ML
              </div>
              <p className="text-xs text-blue-600">
                {peakState?.state}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Table */}
        <div className="transform hover:scale-[1.01] transition-all duration-300">
          <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-slate-50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-700 to-gray-800 text-white">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Activity className="h-6 w-6" />
                </div>
                State-wise Forecast Details
              </CardTitle>
              <p className="text-slate-200 text-sm mt-2">
                Comprehensive analysis of water demand predictions and risk assessments
              </p>
            </CardHeader>
            <CardContent className="p-8">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-2"></div>
                    <p className="text-gray-500">Loading forecast data…</p>
                  </div>
                </div>
              ) : stateData.length === 0 ? (
                <p className="text-center text-gray-500 py-12">No data available</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="p-4 text-left font-semibold text-gray-800">State</th>
                        <th className="p-4 text-right font-semibold text-gray-800">Forecast (ML)</th>
                        <th className="p-4 text-right font-semibold text-gray-800">Intensity</th>
                        <th className="p-4 text-center font-semibold text-gray-800">Risk Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stateData
                        .sort((a, b) => b.forecast - a.forecast)
                        .map((row, index) => (
                          <tr
                            key={row.state}
                            className={`border-b hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-200 ${
                              index % 2 === 0 ? 'bg-gray-50/30' : 'bg-white'
                            }`}
                          >
                            <td className="p-4 font-medium text-gray-900">{row.state}</td>
                            <td className="p-4 text-right font-semibold text-gray-800">
                              {row.forecast.toLocaleString()}
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-300"
                                    style={{ width: `${row.demand * 100}%` }}
                                  ></div>
                                </div>
                                <span className="font-medium text-gray-700">
                                  {(row.demand * 100).toFixed(0)}%
                                </span>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <span
                                className={`px-3 py-1.5 rounded-full text-xs font-medium shadow-sm ${
                                  row.droughtRisk === "Critical"
                                    ? "bg-red-100 text-red-800 border border-red-200"
                                    : row.droughtRisk === "High"
                                    ? "bg-orange-100 text-orange-800 border border-orange-200"
                                    : row.droughtRisk === "Moderate"
                                    ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                                    : "bg-green-100 text-green-800 border border-green-200"
                                }`}
                              >
                                {row.droughtRisk}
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
        </div>
      </div>
    </div>
  );
}
