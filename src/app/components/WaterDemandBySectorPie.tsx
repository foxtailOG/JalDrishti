import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "../../lib/supabase";

/* ================= TYPES ================= */

interface SectorData {
  name: string;
  value: number;
}

/* ================= COLORS ================= */

const COLORS = ["#2563eb", "#dc2626", "#16a34a"]; // Domestic, Industrial, Agriculture

/* ================= COMPONENT ================= */

export function WaterDemandBySectorPie() {
  const [data, setData] = useState<SectorData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSectorData = async () => {
      setLoading(true);

      const { data: rows, error } = await supabase
        .from("water_consumption")
        .select(
          `
          weekly_consumption,
          industrial_index,
          urbanization_level,
          season
        `
        );

      if (error) {
        console.error("Supabase error:", error);
        setLoading(false);
        return;
      }

      if (!rows || rows.length === 0) {
        setData([]);
        setLoading(false);
        return;
      }

      let domestic = 0;
      let industrial = 0;
      let agriculture = 0;

      rows.forEach((row) => {
        const consumption = Number(row.weekly_consumption) || 0;
        const industrialIndex = Number(row.industrial_index) || 0;
        const urbanLevel = Number(row.urbanization_level) || 0;
        const season = row.season?.toLowerCase();

        // 🏭 Industrial contribution
        industrial += consumption * (industrialIndex / 100);

        // 🏠 Domestic contribution
        domestic += consumption * (urbanLevel / 100);

        // 🌾 Agriculture contribution (seasonal impact)
        if (season === "monsoon" || season === "summer") {
          agriculture += consumption * 0.35;
        } else {
          agriculture += consumption * 0.2;
        }
      });

      const total = domestic + industrial + agriculture;

      if (total === 0) {
        setData([]);
        setLoading(false);
        return;
      }

      const formatted: SectorData[] = [
        {
          name: "Domestic",
          value: Math.round((domestic / total) * 100),
        },
        {
          name: "Industrial",
          value: Math.round((industrial / total) * 100),
        },
        {
          name: "Agriculture",
          value: Math.round((agriculture / total) * 100),
        },
      ];

      setData(formatted);
      setLoading(false);
    };

    fetchSectorData();
  }, []);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-lg shadow p-6 h-96">
      <h3 className="text-lg font-semibold mb-4">
        Water Demand by Sector (%)
      </h3>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-500">No data available</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={110}
              label={({ name, value }) => `${name}: ${value}%`}
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${v}%`} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
