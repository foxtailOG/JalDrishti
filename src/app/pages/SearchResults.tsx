import React, { useState, useEffect } from "react";
import { MapPin, Users, Droplets, TrendingUp, Calendar, ArrowLeft } from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { supabase } from "../../lib/supabase";

interface SearchResultsProps {
  searchQuery: string;
  onBack: () => void;
}

interface LocationData {
  state: string;
  population: number;
  weeklyConsumption: number;
  weeklyDemand: number;
  prediction: number;
  region: string;
  temperature: number;
  rainfall: number;
  reservoirLevel: number;
}

const STATE_POPULATION = {
  "Maharashtra": 112374333,
  "Gujarat": 60439692,
  "Rajasthan": 68548437,
  "Goa": 1458545,
  "Uttar Pradesh": 199812341,
  "Delhi": 16787941,
  "Punjab": 27743338,
  "Haryana": 25351462,
  "Uttarakhand": 10086292,
  "Himachal Pradesh": 6864602,
  "Andhra Pradesh": 49386799,
  "Telangana": 35003674,
  "Karnataka": 61095297,
  "Tamil Nadu": 72147030,
  "Kerala": 33406061,
  "West Bengal": 91276115,
  "Odisha": 42155102,
  "Bihar": 104099452,
  "Jharkhand": 32988134,
  "Assam": 31205576,
  "Madhya Pradesh": 72626809,
  "Chhattisgarh": 25545198,
};

const STATE_TO_REGION = {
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

export function SearchResults({ searchQuery, onBack }: SearchResultsProps) {
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchLocationData = async () => {
      if (!searchQuery.trim()) return;
      
      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from("water_consumption")
        .select("*")
        .ilike("state", `%${searchQuery}%`);

      if (error || !data || data.length === 0) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const stateData = data[0];
      const stateName = stateData.state;
      
      const avgData = data.reduce((acc, curr) => ({
        consumption: acc.consumption + (Number(curr.weekly_consumption) || 0),
        rainfall: acc.rainfall + (Number(curr.weekly_rainfall) || 0),
        temperature: acc.temperature + (Number(curr.temperature) || 0),
        reservoir: acc.reservoir + (Number(curr.reservoir_level) || 0),
      }), { consumption: 0, rainfall: 0, temperature: 0, reservoir: 0 });

      const avgConsumption = avgData.consumption / data.length;
      const prediction = avgConsumption * 1.15; // 15% increase prediction

      setLocationData({
        state: stateName,
        population: STATE_POPULATION[stateName as keyof typeof STATE_POPULATION] || 0,
        weeklyConsumption: Math.round(avgConsumption),
        weeklyDemand: Math.round(avgConsumption * 1.1),
        prediction: Math.round(prediction),
        region: STATE_TO_REGION[stateName as keyof typeof STATE_TO_REGION] || "Unknown",
        temperature: Math.round(avgData.temperature / data.length),
        rainfall: Math.round(avgData.rainfall / data.length),
        reservoirLevel: Math.round(avgData.reservoir / data.length),
      });

      setLoading(false);
    };

    fetchLocationData();
  }, [searchQuery]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h2 className="text-2xl font-bold">Searching for "{searchQuery}"...</h2>
        </div>
        <div className="text-center py-12">
          <p className="text-gray-500">Loading location data...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h2 className="text-2xl font-bold">Search Results</h2>
        </div>
        <Card className="p-12 text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Location Not Found</h3>
          <p className="text-gray-600">
            No data found for "{searchQuery}". Please try searching for a different state or city.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{locationData?.state}</h2>
          <p className="text-gray-600">Water consumption and demand analysis</p>
        </div>
        <Badge className="bg-blue-100 text-blue-700">
          {locationData?.region} Region
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold">Population</h3>
          </div>
          <p className="text-2xl font-bold">{locationData?.population.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Total residents</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Droplets className="w-5 h-5 text-teal-600" />
            <h3 className="font-semibold">Weekly Consumption</h3>
          </div>
          <p className="text-2xl font-bold">{locationData?.weeklyConsumption.toLocaleString()} ML</p>
          <p className="text-sm text-gray-500">Current usage</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold">Weekly Demand</h3>
          </div>
          <p className="text-2xl font-bold">{locationData?.weeklyDemand.toLocaleString()} ML</p>
          <p className="text-sm text-gray-500">Required supply</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold">Future Prediction</h3>
          </div>
          <p className="text-2xl font-bold">{locationData?.prediction.toLocaleString()} ML</p>
          <p className="text-sm text-gray-500">Next year estimate</p>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Water Consumption Analysis</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Per Capita Consumption</span>
              <span className="font-semibold">
                {Math.round((locationData?.weeklyConsumption || 0) / (locationData?.population || 1) * 1000000)} L/week
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Demand vs Supply Gap</span>
              <span className="font-semibold text-red-600">
                {((locationData?.weeklyDemand || 0) - (locationData?.weeklyConsumption || 0)).toLocaleString()} ML
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Growth Rate (Predicted)</span>
              <span className="font-semibold text-green-600">+15% annually</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Environmental Factors</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average Temperature</span>
              <span className="font-semibold">{locationData?.temperature}°C</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Weekly Rainfall</span>
              <span className="font-semibold">{locationData?.rainfall} mm</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Reservoir Level</span>
              <span className="font-semibold">{locationData?.reservoirLevel}%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Regional Comparison */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Regional Water Need Prediction</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800">Short Term (3 months)</h4>
            <p className="text-2xl font-bold text-blue-600">
              {Math.round((locationData?.prediction || 0) * 0.25).toLocaleString()} ML
            </p>
            <p className="text-sm text-blue-600">Seasonal adjustment needed</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold text-green-800">Medium Term (1 year)</h4>
            <p className="text-2xl font-bold text-green-600">
              {locationData?.prediction.toLocaleString()} ML
            </p>
            <p className="text-sm text-green-600">Infrastructure planning</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-800">Long Term (5 years)</h4>
            <p className="text-2xl font-bold text-purple-600">
              {Math.round((locationData?.prediction || 0) * 1.8).toLocaleString()} ML
            </p>
            <p className="text-sm text-purple-600">Strategic development</p>
          </div>
        </div>
      </Card>
    </div>
  );
}