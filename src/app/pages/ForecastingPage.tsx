import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Brain, TrendingUp, MapPin, Activity } from "lucide-react";

interface ForecastingPageProps {
  modelType: string;
}

// Mock state-wise water demand data
const stateWaterDemand = {
  "Maharashtra": { demand: 0.9, forecast: 1200 },
  "Delhi": { demand: 0.95, forecast: 920 },
  "Karnataka": { demand: 0.7, forecast: 680 },
  "Tamil Nadu": { demand: 0.8, forecast: 750 },
  "West Bengal": { demand: 0.75, forecast: 720 },
  "Telangana": { demand: 0.65, forecast: 620 },
  "Gujarat": { demand: 0.7, forecast: 670 },
  "Rajasthan": { demand: 0.55, forecast: 520 },
  "Uttar Pradesh": { demand: 0.85, forecast: 980 },
  "Madhya Pradesh": { demand: 0.6, forecast: 560 },
  "Kerala": { demand: 0.5, forecast: 450 },
  "Punjab": { demand: 0.65, forecast: 580 },
  "Haryana": { demand: 0.7, forecast: 620 },
  "Bihar": { demand: 0.6, forecast: 540 },
  "Odisha": { demand: 0.55, forecast: 480 },
};

// Function to get color based on demand level
const getDemandColor = (demand: number) => {
  if (demand >= 0.8) return "#ff0000"; // Red - Critical
  if (demand >= 0.6) return "#ffa500"; // Orange - High  
  if (demand >= 0.4) return "#ffff00"; // Yellow - Medium
  return "#00ff00"; // Green - Low
};

const ForecastHeatmap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map centered on India
    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Load India GeoJSON and color states by demand
    fetch('https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson')
      .then(response => response.json())
      .then(data => {
        L.geoJSON(data, {
          style: (feature) => {
            const stateName = feature?.properties?.NAME_1;
            const stateData = stateWaterDemand[stateName as keyof typeof stateWaterDemand];
            const demandLevel = stateData?.demand || 0.3;
            
            return {
              fillColor: getDemandColor(demandLevel),
              weight: 2,
              opacity: 1,
              color: 'white',
              dashArray: '3',
              fillOpacity: 0.7
            };
          },
          onEachFeature: (feature, layer) => {
            const stateName = feature.properties.NAME_1;
            const stateData = stateWaterDemand[stateName as keyof typeof stateWaterDemand];
            
            if (stateData) {
              layer.bindPopup(`
                <div class="p-3">
                  <h3 class="font-bold text-lg">${stateName}</h3>
                  <p class="text-sm">Forecasted Demand: <strong>${stateData.forecast} MLD</strong></p>
                  <p class="text-sm">Demand Level: <strong>${(stateData.demand * 100).toFixed(0)}%</strong></p>
                  <p class="text-sm">Status: <strong>${
                    stateData.demand >= 0.8 ? 'Critical' : 
                    stateData.demand >= 0.6 ? 'High' : 
                    stateData.demand >= 0.4 ? 'Medium' : 'Low'
                  }</strong></p>
                </div>
              `);
            } else {
              layer.bindPopup(`
                <div class="p-3">
                  <h3 class="font-bold text-lg">${stateName}</h3>
                  <p class="text-sm text-gray-500">No forecast data available</p>
                </div>
              `);
            }
          }
        }).addTo(map);
      })
      .catch(error => {
        console.error('Error loading GeoJSON:', error);
        // Fallback: Add some sample markers if GeoJSON fails
        const samplePoints = [
          { name: "Delhi", lat: 28.7041, lng: 77.1025, demand: 0.95 },
          { name: "Mumbai", lat: 19.0760, lng: 72.8777, demand: 0.9 },
          { name: "Bangalore", lat: 12.9716, lng: 77.5946, demand: 0.7 },
        ];
        
        samplePoints.forEach(point => {
          const marker = L.circleMarker([point.lat, point.lng], {
            radius: 15,
            fillColor: getDemandColor(point.demand),
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          }).addTo(map);
          
          marker.bindPopup(`
            <div class="p-2">
              <h3 class="font-bold">${point.name}</h3>
              <p class="text-sm">Demand Level: ${(point.demand * 100).toFixed(0)}%</p>
            </div>
          `);
        });
      });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return <div ref={mapRef} style={{ height: 500, width: '100%' }} />;
};

export function ForecastingPage({ modelType }: ForecastingPageProps) {
  return (
    <div className="space-y-8">
      {/* Forecast Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forecast</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6,950 MLD</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Next 7 days average
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Cities</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">3</div>
            <p className="text-xs text-muted-foreground">
              Delhi, Mumbai, Chennai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92.4%</div>
            <p className="text-xs text-muted-foreground">
              {modelType.toUpperCase()} model
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peak Demand</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">920 MLD</div>
            <p className="text-xs text-muted-foreground">
              Delhi (highest)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🗺️ Water Demand Forecast Heatmap
            <span className="text-sm font-normal text-gray-500">
              ({modelType.toUpperCase()} Model)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ForecastHeatmap />
          
          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm">Low Demand</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm">Medium Demand</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span className="text-sm">High Demand</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm">Critical Demand</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* City Forecast Table */}
      <Card>
        <CardHeader>
          <CardTitle>State-wise Forecast Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">State</th>
                  <th className="text-right p-3">Forecasted Demand (MLD)</th>
                  <th className="text-right p-3">Intensity Level</th>
                  <th className="text-center p-3">Risk Status</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stateWaterDemand)
                  .sort(([,a], [,b]) => b.forecast - a.forecast)
                  .map(([stateName, data]) => (
                    <tr key={stateName} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{stateName}</td>
                      <td className="p-3 text-right">{data.forecast}</td>
                      <td className="p-3 text-right">{(data.demand * 100).toFixed(0)}%</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          data.demand >= 0.8 
                            ? "bg-red-100 text-red-800" 
                            : data.demand >= 0.6
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}>
                          {data.demand >= 0.8 ? "Critical" : data.demand >= 0.6 ? "High" : data.demand >= 0.4 ? "Medium" : "Low"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}