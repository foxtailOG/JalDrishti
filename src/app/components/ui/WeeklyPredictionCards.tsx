const weeklyPredictions = [
  { week: "Week 1", demand: "1,02,500 ML", trend: "+3.1%" },
  { week: "Week 2", demand: "1,06,800 ML", trend: "+4.2%" },
  { week: "Week 3", demand: "1,10,200 ML", trend: "+3.2%" },
  { week: "Week 4", demand: "1,14,900 ML", trend: "+4.3%" },
];

export function WeeklyPredictionCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {weeklyPredictions.map((w) => (
        <div
          key={w.week}
          className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-lg p-6 shadow"
        >
          <p className="text-sm opacity-90">{w.week}</p>
          <h3 className="text-2xl font-bold mt-1">{w.demand}</h3>
          <p className="text-sm mt-2">Expected Change: {w.trend}</p>
        </div>
      ))}
    </div>
  );
}
