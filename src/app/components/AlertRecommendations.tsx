export function AlertRecommendations() {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-3">
        Recommended Actions
      </h3>

      <ul className="list-disc list-inside text-gray-600 space-y-2">
        <li>Initiate controlled water supply scheduling</li>
        <li>Issue public water conservation advisories</li>
        <li>Increase monitoring of reservoirs and pipelines</li>
        <li>Coordinate with disaster management authorities</li>
        <li>Deploy emergency water tankers if required</li>
      </ul>
    </div>
  );
}
