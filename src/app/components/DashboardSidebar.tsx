import { BarChart3, Droplets, Calendar, Settings, LayoutDashboard, Bell, FileText } from "lucide-react";

type ActiveView = "dashboard" | "demand" | "analytics" | "forecasts" | "alerts" | "reports" | "settings";

interface DashboardSidebarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
}

export function DashboardSidebar({ activeView, onViewChange }: DashboardSidebarProps) {
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", view: "dashboard" as ActiveView },
    { icon: Droplets, label: "Water Demand", view: "demand" as ActiveView },
    { icon: BarChart3, label: "Analytics", view: "analytics" as ActiveView },
    { icon: Calendar, label: "Forecasts", view: "forecasts" as ActiveView },
    { icon: Bell, label: "Alerts", view: "alerts" as ActiveView },
    // { icon: FileText, label: "Reports", view: "reports" as ActiveView },
    { icon: Settings, label: "Settings", view: "settings" as ActiveView },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-900 to-blue-950 text-white h-screen flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-400 rounded-lg flex items-center justify-center">
            <Droplets className="w-6 h-6 text-blue-950" />
          </div>
          <div>
            <h1 className="font-bold text-lg">AquaForecast</h1>
            <p className="text-xs text-blue-300">Water Intelligence</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => (
            <li key={index}>
              <button
                onClick={() => onViewChange(item.view)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeView === item.view
                    ? "bg-teal-400 text-blue-950 font-medium shadow-lg"
                    : "text-blue-200 hover:bg-blue-800 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-blue-800">
        <div className="text-xs text-blue-300">
          <p>Last Updated</p>
          <p className="text-white font-medium">Jan 27, 2026 09:15</p>
        </div>
      </div>
    </aside>
  );
}