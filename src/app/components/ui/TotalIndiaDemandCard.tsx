import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Droplets, TrendingUp, MapPin, Users } from "lucide-react";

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
            <div className="flex items-center justify-center mb-2">
              <Droplets className="h-8 w-8 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-900">12,450</div>
            <div className="text-sm text-blue-700">MLD Current Demand</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-900">+6.2%</div>
            <div className="text-sm text-green-700">Annual Growth Rate</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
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