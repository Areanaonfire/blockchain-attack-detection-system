import { useEffect, useState } from "react";
import API from "../services/api";

function AlertCenter() {
  const [alerts, setAlerts] = useState([]);

  const fetchAlerts = async () => {
    try {
      const res = await API.get("/logs/tamper-history");
      setAlerts(res.data.data);
    } catch {
      console.error("Failed to fetch alerts");
    }
  };

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const getColor = (severity) => {
    if (severity === "CRITICAL") return "bg-red-600";
    if (severity === "MEDIUM") return "bg-yellow-500";
    return "bg-green-600";
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      
      <h1 className="text-3xl font-bold text-red-400 mb-8">
        🚨 Security Alert Center
      </h1>

      {alerts.length === 0 ? (
        <p className="text-gray-400">No alerts detected</p>
      ) : (
        <div className="space-y-6">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700"
            >
              <div className="flex justify-between items-center">

                <h2 className="text-lg font-semibold text-white">
                  {alert.reason}
                </h2>

                <span className={`px-3 py-1 text-sm rounded-full ${getColor(alert.severity)}`}>
                  {alert.severity}
                </span>

              </div>

              <p className="text-gray-400 mt-2">
                Action: {alert.action}
              </p>

              <p className="text-gray-500 text-sm mt-1">
                {new Date(alert.detected_at).toLocaleString()}
              </p>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AlertCenter;