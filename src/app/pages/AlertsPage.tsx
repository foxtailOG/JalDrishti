import { AlertsSummary } from "../components/AlertsSummary";
import { EmergencyAlertCard } from "../components/EmergencyAlertCard";
import { AlertRecommendations } from "../components/AlertRecommendations";

export function AlertsPage() {
  return (
    <div className="space-y-8">
      <AlertsSummary />

      <EmergencyAlertCard />

      <AlertRecommendations />
    </div>
  );
}
