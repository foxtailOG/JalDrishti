import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertTriangle, TrendingUp, Droplets, Clock } from "lucide-react";

export function DemandInsightsPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Demand Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-800">High Demand Alert</p>
            <p className="text-xs text-yellow-700">Central zone approaching 85% capacity</p>
          </div>
        </div>

        <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
          <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Growth Trend</p>
            <p className="text-xs text-blue-700">5.2% increase in summer demand</p>
          </div>
        </div>

        <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
          <Droplets className="h-5 w-5 text-green-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-green-800">Efficiency Gain</p>
            <p className="text-xs text-green-700">2.1% reduction in wastage</p>
          </div>
        </div>

        <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
          <Clock className="h-5 w-5 text-purple-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-purple-800">Peak Hours</p>
            <p className="text-xs text-purple-700">6-9 AM and 6-9 PM daily peaks</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}