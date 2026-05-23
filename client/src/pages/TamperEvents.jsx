import { useEffect, useState } from "react";
import API from "../services/api";

function TamperEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/logs/tamper-history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setEvents(res.data.data || []);
      } catch (error) {
        console.error("Failed to fetch tamper events", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold text-red-500 mb-8">
        Tamper Detection History
      </h1>

      {loading ? (
        <p className="text-gray-400">Loading tamper events...</p>
      ) : events.length === 0 ? (
        <p className="text-gray-400">No tampering detected.</p>
      ) : (
        <div className="overflow-x-auto bg-gray-800 rounded-2xl shadow-lg">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-700 uppercase text-xs text-gray-300">
              <tr>
                <th className="px-6 py-4 text-left">Log Action</th>
                <th className="px-6 py-4 text-left">Reason</th>
                <th className="px-6 py-4 text-left">Detected At</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr
                  key={event.id}
                  className="border-t border-gray-700 hover:bg-gray-700/40"
                >
                  <td className="px-6 py-4 text-purple-400">
                    {event.action}
                  </td>

                  <td className="px-6 py-4 text-red-400">
                    {event.reason}
                  </td>

                  <td className="px-6 py-4 text-gray-400">
                    {new Date(event.detected_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TamperEvents;