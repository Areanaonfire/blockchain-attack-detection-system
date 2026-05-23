import { useEffect, useState } from "react";
import API from "../services/api";

function LogViewer() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/logs", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setLogs(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch logs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const copyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    alert("Hash copied!");
  };

  const filteredLogs = logs.filter((log) => {
  
    const searchText = search.toLowerCase();

const matchesSearch =
  log.action.toLowerCase().includes(searchText) ||
  log.log_hash.toLowerCase().includes(searchText) ||
  log.digital_signature.toLowerCase().includes(searchText) ||
  log.status.toLowerCase().includes(searchText) ||
  new Date(log.created_at)
    .toLocaleString()
    .toLowerCase()
    .includes(searchText);

  const matchesFilter =
    filter === "All" ? true : log.status === filter;

  return matchesSearch && matchesFilter;
});

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">

  <h1 className="text-3xl font-bold text-purple-500">
    Blockchain Log Viewer
  </h1>

  <div className="flex gap-3 flex-wrap">

    {/* SEARCH */}
    <input
      type="text"
      placeholder="Search logs..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none"
    />

    {/* FILTER */}
    <select
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white"
    >
      <option value="All">All</option>
      <option value="Verified">Verified</option>
      <option value="Tampered">Tampered</option>
    </select>

    {/* DOWNLOAD */}
    <button
      onClick={() => {
        const csv = [
            "Action,Status,Time",
            ...logs.map((l) => `${l.action},${l.status},${l.created_at}`)
          ].join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "logs.csv";
        a.click();
      }}
      className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
    >
      Download CSV
    </button>

  </div>
</div>

      {loading ? (
        <div className="text-center text-gray-400 animate-pulse">
          Loading blockchain logs...
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center text-gray-400">
          No logs found.
        </div>
      ) : (
      <>
      <p className="text-gray-400 mb-4 text-sm">
          Showing {filteredLogs.length} of {logs.length} logs
      </p>
      
        
        <div className="overflow-x-auto bg-gray-800 rounded-2xl shadow-lg">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-700 text-gray-300 uppercase text-xs tracking-wider sticky top-0">
              <tr>
                <th className="px-6 py-4 text-left">Action</th>
                <th className="px-6 py-4 text-left">Hash</th>
                <th className="px-6 py-4 text-left">Signature</th>
                <th className="px-6 py-4 text-left">Time</th>
                <th className="px-6 py-4 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
            <tr>
                <td colSpan="5" className="text-center py-6 text-gray-400">
                      No matching logs found
                </td>
            </tr>
            ) : (
  filteredLogs.map((log) => (
              <tr
                key={log.id}
                className={`border-t border-gray-700 hover:bg-gray-700/40 transition duration-200 ${
                log.status === "Tampered" ? "bg-red-900/30" : ""
                }`}
               >
                
                  <td className="px-6 py-4">{log.action}</td>

                  <td className="px-6 py-4 text-purple-400 text-xs">
                    <div className="flex items-center gap-2">
                      {log.log_hash.slice(0, 18)}...
                      <button
                        onClick={() => copyHash(log.log_hash)}
                        className="text-gray-400 hover:text-white text-xs"
                      >
                        Copy
                      </button>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-green-400 text-xs">
                    {log.digital_signature.slice(0, 18)}...
                  </td>

                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {new Date(log.created_at).toLocaleString()}
                  </td>

                  <td className="px-6 py-4">
                    {log.status === "Tampered" ? (
                      <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs">
                        Tampered
                      </span>
                    ) : (
                      <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs">
                        Verified
                      </span>
                    )}
                  </td>
                </tr>
                ))            
              )}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}

export default LogViewer;