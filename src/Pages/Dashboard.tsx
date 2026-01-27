import React, { useEffect, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Droplet,
  BarChart3,
  Bell,
  AlertTriangle,
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

import "./dashboard.css";

/* ================= MAP DATA ================= */

type EmergencyData = {
  demand: number;
  emergencyLevel: 1 | 2 | 3;
  lat: number;
  lng: number;
};

const areaEmergencyData: Record<string, EmergencyData> = {
  Maharashtra: { demand: 520, emergencyLevel: 3, lat: 19.7515, lng: 75.7139 },
  Gujarat: { demand: 450, emergencyLevel: 2, lat: 22.2587, lng: 71.1924 },
  Rajasthan: { demand: 380, emergencyLevel: 2, lat: 27.0238, lng: 74.2179 },
  Karnataka: { demand: 420, emergencyLevel: 2, lat: 15.3173, lng: 75.7139 },
  "Tamil Nadu": { demand: 480, emergencyLevel: 3, lat: 11.1271, lng: 78.6569 },
  "Uttar Pradesh": { demand: 560, emergencyLevel: 3, lat: 26.8467, lng: 80.9462 },
  "Madhya Pradesh": { demand: 390, emergencyLevel: 1, lat: 22.9734, lng: 78.6569 },
  Kerala: { demand: 310, emergencyLevel: 1, lat: 10.8505, lng: 76.2711 },
  Delhi: { demand: 540, emergencyLevel: 3, lat: 28.7041, lng: 77.1025 },
};

const getMarkerColor = (level: 1 | 2 | 3) => {
  switch (level) {
    case 1: return "#22c55e";
    case 2: return "#f59e0b";
    case 3: return "#ef4444";
  }
};

/* ================= CHART DATA ================= */

const demandData = [
  { day: "Mon", actual: 420, predicted: 435 },
  { day: "Tue", actual: 425, predicted: 440 },
  { day: "Wed", actual: 430, predicted: 445 },
  { day: "Thu", actual: 438, predicted: 452 },
  { day: "Fri", actual: 445, predicted: 460 },
];

/* ================= DASHBOARD ================= */

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Urban Water Demand Forecaster</h1>
        <button className="admin-btn">Admin Panel</button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          title="Current Demand"
          value="420 MLD"
          icon={<Droplet color="#2563eb" />}
        />
        <StatCard
          title="Predicted Demand"
          value="455 MLD"
          icon={<BarChart3 color="#16a34a" />}
        />
        <StatCard
          title="Available Supply"
          value="480 MLD"
          icon={<Droplet color="#0891b2" />}
        />
        <StatCard
          title="Demand–Supply Gap"
          value="-25 MLD"
          icon={<AlertTriangle color="#dc2626" />}
          danger
        />
      </div>

      {/* Chart + Alerts */}
      <div className="main-grid">
        <div className="card">
          <h2>Water Demand Prediction (ML Output)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={demandData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="#16a34a"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 style={{ display: "flex", gap: 8 }}>
            <Bell size={18} /> Alerts
          </h2>

          <AlertItem
            text="High demand predicted in Zone 3"
            type="danger"
          />
          <AlertItem
            text="Possible leakage detected in Zone 5"
            type="warning"
          />
          <AlertItem
            text="Supply stable in Zone 1"
            type="success"
          />
        </div>
      </div>

      {/* MAP */}
      <div className="card map-box">
        <h2>Emergency Demand Map (India)</h2>
        <LeafletMap />
        <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
          <Legend color="#22c55e" label="Normal" />
          <Legend color="#f59e0b" label="Warning" />
          <Legend color="#ef4444" label="Critical" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

/* ================= COMPONENTS ================= */

const LeafletMap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Prepare heatmap data
    const heatmapData = Object.entries(areaEmergencyData).map(([stateName, data]) => {
      // Use demand value as intensity (normalized)
      const intensity = data.demand / 600; // Normalize to 0-1 range
      return [data.lat, data.lng, intensity] as [number, number, number];
    });

    // Add heatmap layer
    (L as any).heatLayer(heatmapData, {
      radius: 50,
      blur: 25,
      maxZoom: 10,
      gradient: {
        0.2: '#22c55e',
        0.5: '#f59e0b', 
        1.0: '#ef4444'
      }
    }).addTo(map);

    // Add markers with popups for reference
    Object.entries(areaEmergencyData).forEach(([stateName, data]) => {
      const status = data.emergencyLevel === 3 ? "CRITICAL" : data.emergencyLevel === 2 ? "WARNING" : "NORMAL";
      
      const marker = L.marker([data.lat, data.lng], {
        opacity: 0.7
      }).addTo(map);

      marker.bindPopup(`
        <strong>${stateName}</strong><br/>
        Demand: ${data.demand} MLD<br/>
        Status: ${status}
      `);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return <div ref={mapRef} style={{ height: 420, width: '100%' }} />;
};

type StatCardProps = {
  title: string;
  value: string;
  icon: React.ReactNode;
  danger?: boolean;
};

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  danger,
}) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div>
      <p className="stat-title">{title}</p>
      <p className={`stat-value ${danger ? "stat-danger" : ""}`}>
        {value}
      </p>
    </div>
  </div>
);

type AlertItemProps = {
  text: string;
  type: "danger" | "warning" | "success";
};

const AlertItem: React.FC<AlertItemProps> = ({ text, type }) => (
  <div className={`alert alert-${type}`}>{text}</div>
);

type LegendProps = {
  color: string;
  label: string;
};

const Legend: React.FC<LegendProps> = ({ color, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div
      style={{
        width: 14,
        height: 14,
        borderRadius: 4,
        backgroundColor: color,
      }}
    />
    <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
  </div>
);