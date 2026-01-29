import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { AlertTriangle, Droplets, TrendingUp, MapPin, Activity, Clock } from "lucide-react";

/* ================= WATER CAPACITY DATA FROM WATER DEMAND PAGE ================= */

const STATE_WATER_CAPACITY: Record<string, number> = {
  "Andhra Pradesh": 1555,
  "Arunachal Pradesh": 24292,
  "Assam": 3696,
  "Bihar": 1186,
  "Chhattisgarh": 4391,
  "Delhi": 86,
  "Goa": 2439,
  "Gujarat": 1503,
  "Haryana": 1071,
  "Himachal Pradesh": 7936,
  "Jharkhand": 2015,
  "Karnataka": 1784,
  "Kerala": 2818,
  "Madhya Pradesh": 1951,
  "Maharashtra": 1654,
  "Manipur": 7569,
  "Meghalaya": 9125,
  "Mizoram": 15244,
  "Nagaland": 9008,
  "Odisha": 2397,
  "Punjab": 1436,
  "Rajasthan": 780,
  "Sikkim": 9965,
  "Tamil Nadu": 820,
  "Telangana": 1239,
  "Tripura": 2663,
  "Uttar Pradesh": 828,
  "Uttarakhand": 2179,
  "West Bengal": 1473
};

const WATER_UTILIZATION_EFFICIENCY: Record<string, number> = {
  "Andhra Pradesh": 68,
  "Arunachal Pradesh": 45,
  "Assam": 52,
  "Bihar": 71,
  "Chhattisgarh": 58,
  "Delhi": 89,
  "Goa": 62,
  "Gujarat": 78,
  "Haryana": 82,
  "Himachal Pradesh": 48,
  "Jharkhand": 64,
  "Karnataka": 72,
  "Kerala": 66,
  "Madhya Pradesh": 61,
  "Maharashtra": 75,
  "Manipur": 41,
  "Meghalaya": 38,
  "Mizoram": 35,
  "Nagaland": 43,
  "Odisha": 59,
  "Punjab": 85,
  "Rajasthan": 91,
  "Sikkim": 42,
  "Tamil Nadu": 79,
  "Telangana": 73,
  "Tripura": 47,
  "Uttar Pradesh": 76,
  "Uttarakhand": 54,
  "West Bengal": 69
};

/* ================= CONFIG ================= */

const ALERT_CONFIG = {
  waterStressThreshold: 1700, // UN water stress threshold
  criticalCapacityThreshold: 1000, // Water scarcity line
  lowEfficiencyThreshold: 50,
  highEfficiencyThreshold: 85,
  tempHigh: 35,
  criticalScore: 4,
  highScore: 2,
};

/* ================= TYPES ================= */

type AlertLevel = "Critical" | "High" | "Medium";

interface Alert {
  state: string;
  capacity: number;
  efficiency: number;
  reason: string;
  level: AlertLevel;
  mapColor: string;
  recommendations: string[];
}

interface WeatherData {
  location: { name: string };
  current: {
    temp_c: number;
    humidity: number;
    condition: { text: string };
  };
}

/* ================= ALERT ENGINE ================= */

function getMapColor(capacity: number): string {
  if (capacity >= 10000) return '#006400'; // Very High - Dark Green
  if (capacity >= 5000) return '#32CD32';  // High - Lime Green
  if (capacity >= 2000) return '#FFD700';  // Medium - Gold
  if (capacity >= 1000) return '#FF8C00';  // Low - Dark Orange
  return '#FF0000'; // Very Low - Red
}

function evaluateStateRisk(state: string, weather?: WeatherData): Alert | null {
  const capacity = STATE_WATER_CAPACITY[state] || 1500;
  const efficiency = WATER_UTILIZATION_EFFICIENCY[state] || 65;
  
  let score = 0;
  const reasons: string[] = [];
  const recommendations: string[] = [];

  // Critical capacity check (below 1000 m³/capita)
  if (capacity < ALERT_CONFIG.criticalCapacityThreshold) {
    score += 3;
    reasons.push("Critical water scarcity");
    recommendations.push("Implement emergency water rationing");
    recommendations.push("Deploy water tankers immediately");
  }
  // Water stress check (below 1700 m³/capita)
  else if (capacity < ALERT_CONFIG.waterStressThreshold) {
    score += 2;
    reasons.push("Water stressed region");
    recommendations.push("Increase water conservation measures");
  }

  // Low efficiency check
  if (efficiency < ALERT_CONFIG.lowEfficiencyThreshold) {
    score += 2;
    reasons.push("Low utilization efficiency");
    recommendations.push("Improve water distribution infrastructure");
  }

  // Weather impact
  if (weather && weather.current.temp_c > ALERT_CONFIG.tempHigh) {
    score += 1;
    reasons.push("High temperature increasing demand");
    recommendations.push("Monitor increased water demand");
  }

  if (score < ALERT_CONFIG.highScore) return null;

  // Determine alert level
  let level: AlertLevel = "Medium";
  if (score >= ALERT_CONFIG.criticalScore) level = "Critical";
  else if (score >= ALERT_CONFIG.highScore) level = "High";

  return {
    state,
    capacity,
    efficiency,
    level,
    reason: reasons.slice(0, 3).join(", "),
    mapColor: getMapColor(capacity),
    recommendations: recommendations.slice(0, 3)
  };
}

/* ================= DATA HOOK ================= */

function useAlertsData() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [weatherData, setWeatherData] = useState<Record<string, WeatherData>>({});

  useEffect(() => {
    const fetchAlertsAndWeather = async () => {
      setLoading(true);

      // Fetch weather data for major cities
      const majorCities = ["Delhi", "Mumbai", "Bangalore", "Kolkata", "Chennai", "Hyderabad", "Pune", "Ahmedabad"];
      const weatherPromises = majorCities.map(async (city) => {
        try {
          const response = await fetch(`http://api.weatherapi.com/v1/current.json?key=${import.meta.env.VITE_WEATHER_APIKEY}&q=${city}&aqi=no`);
          const data = await response.json();
          return { city, data };
        } catch (error) {
          console.error(`Weather fetch error for ${city}:`, error);
          return null;
        }
      });

      const weatherResults = await Promise.all(weatherPromises);
      const weatherMap: Record<string, WeatherData> = {};
      weatherResults.forEach(result => {
        if (result) {
          weatherMap[result.city] = result.data;
        }
      });
      setWeatherData(weatherMap);

      // Generate alerts based on water capacity data
      const generated: Alert[] = [];
      
      Object.keys(STATE_WATER_CAPACITY).forEach(state => {
        // Get weather data for the state (use Delhi weather as default)
        const stateWeather = weatherMap["Delhi"];
        const result = evaluateStateRisk(state, stateWeather);
        if (result) {
          generated.push(result);
        }
      });

      // Sort by severity and capacity
      generated.sort((a, b) => {
        const levelOrder = { "Critical": 3, "High": 2, "Medium": 1 };
        if (levelOrder[a.level] !== levelOrder[b.level]) {
          return levelOrder[b.level] - levelOrder[a.level];
        }
        return a.capacity - b.capacity; // Lower capacity first
      });

      setAlerts(generated);
      setLastUpdated(new Date().toLocaleString());
      setLoading(false);
    };

    fetchAlertsAndWeather();
  }, []);

  return { alerts, loading, lastUpdated, weatherData };
}

/* ================= PAGE ================= */

export function AlertsPage() {
  const { alerts, loading, lastUpdated, weatherData } = useAlertsData();

  const criticalCount = useMemo(
    () => alerts.filter((a) => a.level === "Critical").length,
    [alerts]
  );

  const highCount = useMemo(
    () => alerts.filter((a) => a.level === "High").length,
    [alerts]
  );

  const mediumCount = useMemo(
    () => alerts.filter((a) => a.level === "Medium").length,
    [alerts]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <AlertsSummary
          criticalCount={criticalCount}
          highCount={highCount}
          mediumCount={mediumCount}
          loading={loading}
          lastUpdated={lastUpdated}
        />

        <WaterCapacityOverview alerts={alerts} loading={loading} />

        <EmergencyAlertList alerts={alerts} loading={loading} />

        <AlertRecommendations alerts={alerts} />
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function AlertsSummary({
  criticalCount,
  highCount,
  mediumCount,
  loading,
  lastUpdated,
}: {
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  loading: boolean;
  lastUpdated: string;
}) {
  return (
    <Card className="shadow-2xl border-0 bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="flex items-center gap-3 text-3xl">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
            <AlertTriangle className="h-8 w-8" />
          </div>
          🚨 Water Security Alert Dashboard
        </CardTitle>
        <p className="text-red-100 mt-2">
          Real-time monitoring based on NITI Aayog water capacity data and weather conditions
        </p>
      </CardHeader>
      <CardContent className="relative z-10">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mr-3"></div>
            <p className="text-red-100">Analyzing water security status…</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <div className="text-4xl font-bold mb-2">{criticalCount}</div>
                <div className="text-sm text-red-100">🔴 Critical States</div>
                <div className="text-xs text-red-200 mt-1">Below 1000 m³/capita</div>
              </div>
              <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <div className="text-4xl font-bold mb-2">{highCount}</div>
                <div className="text-sm text-red-100">🟠 High Risk States</div>
                <div className="text-xs text-red-200 mt-1">Below 1700 m³/capita</div>
              </div>
              <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <div className="text-4xl font-bold mb-2">{mediumCount}</div>
                <div className="text-sm text-red-100">🟡 Medium Risk States</div>
                <div className="text-xs text-red-200 mt-1">Low efficiency</div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <p className="text-sm text-red-100 mb-2">
                <strong>{criticalCount + highCount + mediumCount}</strong> states require attention based on water capacity analysis
              </p>
              <p className="text-xs text-red-200">
                Last updated: {lastUpdated} • Data source: NITI Aayog & WeatherAPI
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function WaterCapacityOverview({ alerts, loading }: { alerts: Alert[]; loading: boolean }) {
  if (loading) return null;
  
  const criticalStates = alerts.filter(a => a.level === "Critical");
  const highRiskStates = alerts.filter(a => a.level === "High");
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-red-50">
        <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
          <CardTitle className="flex items-center gap-2">
            <Droplets className="h-5 w-5" />
            Critical Water Scarcity States
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {criticalStates.length === 0 ? (
            <p className="text-green-600 text-center py-4">✅ No states in critical water scarcity</p>
          ) : (
            <div className="space-y-3">
              {criticalStates.slice(0, 5).map(alert => (
                <div key={alert.state} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-gray-300" 
                      style={{ backgroundColor: alert.mapColor }}
                    ></div>
                    <span className="font-medium">{alert.state}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-red-700">{alert.capacity} m³/capita</div>
                    <div className="text-xs text-gray-600">{alert.efficiency}% efficiency</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-orange-50">
        <CardHeader className="bg-gradient-to-r from-orange-600 to-orange-700 text-white">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Water Stressed States
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {highRiskStates.length === 0 ? (
            <p className="text-green-600 text-center py-4">✅ No states under water stress</p>
          ) : (
            <div className="space-y-3">
              {highRiskStates.slice(0, 5).map(alert => (
                <div key={alert.state} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-gray-300" 
                      style={{ backgroundColor: alert.mapColor }}
                    ></div>
                    <span className="font-medium">{alert.state}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-orange-700">{alert.capacity} m³/capita</div>
                    <div className="text-xs text-gray-600">{alert.efficiency}% efficiency</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function EmergencyAlertList({
  alerts,
  loading,
}: {
  alerts: Alert[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Loading detailed alerts…</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!alerts.length) {
    return (
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardContent className="text-center py-12">
          <div className="text-6xl mb-4">✅</div>
          <p className="text-green-700 font-semibold text-lg">All states have adequate water security</p>
          <p className="text-green-600 text-sm mt-2">No emergency alerts detected based on current capacity analysis</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-gray-50">
      <CardHeader className="bg-gradient-to-r from-gray-700 to-gray-800 text-white">
        <CardTitle className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <Activity className="h-5 w-5" />
          </div>
          Detailed State-wise Water Security Alerts
        </CardTitle>
        <p className="text-gray-200 text-sm mt-1">
          Comprehensive analysis based on water capacity, utilization efficiency, and weather conditions
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {alerts.map((alert) => {
            const getBorderColor = () => {
              switch (alert.level) {
                case "Critical": return "border-red-600 bg-red-50";
                case "High": return "border-orange-500 bg-orange-50";
                case "Medium": return "border-yellow-500 bg-yellow-50";
                default: return "border-gray-400 bg-gray-50";
              }
            };
            
            const getBadgeColor = () => {
              switch (alert.level) {
                case "Critical": return "bg-red-600 text-white";
                case "High": return "bg-orange-500 text-white";
                case "Medium": return "bg-yellow-500 text-white";
                default: return "bg-gray-500 text-white";
              }
            };
            
            return (
              <div
                key={alert.state}
                className={`border-l-4 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 ${getBorderColor()}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-gray-300" 
                      style={{ backgroundColor: alert.mapColor }}
                      title={`Map color indicator`}
                    ></div>
                    <h3 className="text-xl font-bold text-gray-800">{alert.state}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBadgeColor()}`}>
                    {alert.level}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-white/70 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{alert.capacity.toLocaleString()}</div>
                    <div className="text-xs text-gray-600">m³/capita capacity</div>
                  </div>
                  <div className="text-center p-3 bg-white/70 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{alert.efficiency}%</div>
                    <div className="text-xs text-gray-600">utilization efficiency</div>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Issues:</strong> {alert.reason}
                  </p>
                </div>
                
                {alert.recommendations.length > 0 && (
                  <div className="bg-white/80 rounded-lg p-3">
                    <p className="text-sm font-semibold text-gray-800 mb-2">Recommended Actions:</p>
                    <ul className="text-xs text-gray-700 space-y-1">
                      {alert.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-blue-600 mt-0.5">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function AlertRecommendations({ alerts }: { alerts: Alert[] }) {
  const criticalStates = alerts.filter(a => a.level === "Critical");
  const highRiskStates = alerts.filter(a => a.level === "High");
  
  const generalActions = [
    "Monitor water capacity levels across all states continuously",
    "Implement water conservation campaigns in stressed regions",
    "Improve water distribution infrastructure efficiency",
    "Coordinate with meteorological departments for weather updates",
    "Establish emergency water supply protocols",
    "Promote rainwater harvesting in low-capacity states",
    "Invest in water recycling and treatment facilities"
  ];
  
  const criticalActions = [
    "Deploy emergency water tankers immediately",
    "Implement strict water rationing measures",
    "Activate disaster management protocols",
    "Coordinate with neighboring states for water sharing",
    "Set up temporary water distribution centers"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-blue-50">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            General Water Security Measures
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ul className="space-y-3">
            {generalActions.map((action, i) => (
              <li key={i} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                  {i + 1}
                </div>
                <span className="text-sm text-gray-700 leading-relaxed">{action}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      
      {(criticalStates.length > 0 || highRiskStates.length > 0) && (
        <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-red-50">
          <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Emergency Response Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {criticalStates.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-600 rounded-full"></span>
                  For Critical States ({criticalStates.length})
                </h4>
                <ul className="space-y-2">
                  {criticalActions.map((action, i) => (
                    <li key={i} className="flex items-start gap-3 p-2 bg-red-50 rounded-lg">
                      <span className="text-red-600 mt-1">•</span>
                      <span className="text-sm text-gray-700">{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="bg-white/80 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-2">Priority States for Immediate Action:</h4>
              <div className="flex flex-wrap gap-2">
                {[...criticalStates, ...highRiskStates].slice(0, 8).map(alert => (
                  <span key={alert.state} className={`px-3 py-1 rounded-full text-xs font-medium ${
                    alert.level === "Critical" ? "bg-red-100 text-red-800" : "bg-orange-100 text-orange-800"
                  }`}>
                    {alert.state}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
