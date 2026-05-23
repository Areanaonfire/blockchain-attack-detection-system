import { useEffect, useState } from "react";
import API from "../services/api";

function AttackTimeline() {
  const [events, setEvents] = useState([]);

  const fetchEvents = async () => {
    try {
      const res = await API.get("/logs/tamper-history");
      setEvents(res.data.data);
    } catch {
      console.error("Failed to fetch attack events");
    }
  };

  useEffect(() => {
    fetchEvents();

    const interval = setInterval(() => {
      fetchEvents();
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold text-red-400 mb-8">
        🚨 Attack Timeline
      </h1>

      {events.length === 0 ? (
        <p className="text-gray-400">No attacks detected</p>
      ) : (
        <div className="space-y-6">
          {events.map((event, index) => (
            <div
              key={event.id}
              className="bg-gray-800 p-5 rounded-xl border border-red-500 shadow-lg"
            >
              <p className="text-red-400 font-semibold">
                {event.reason}
              </p>

              <p className="text-gray-400 text-sm mt-1">
                {new Date(event.detected_at).toLocaleString()}
              </p>

              <span className="inline-block mt-3 text-xs px-3 py-1 rounded-full bg-red-600">
                ATTACK DETECTED
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AttackTimeline;