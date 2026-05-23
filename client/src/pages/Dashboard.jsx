import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { jwtDecode } from "jwt-decode";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


function Dashboard() {
  const navigate = useNavigate();

  
  const [chainStatus, setChainStatus] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [role, setRole] = useState(null);
  
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertType, setAlertType] = useState(null);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

const downloadPDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Blockchain Security Report", 14, 20);

  doc.setFontSize(12);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  doc.text(`Total Logs: ${analytics.totalLogs}`, 14, 45);
  doc.text(`Verified Logs: ${analytics.verifiedCount}`, 14, 55);
  doc.text(`Tampered Logs: ${analytics.tamperedCount}`, 14, 65);
  doc.text(`Total Blocks: ${analytics.totalBlocks}`, 14, 75);
  doc.setTextColor(40, 40, 40);

  doc.text(
    `Blockchain Status: ${
      chainStatus ? "Secure" : "Compromised"
    }`,
    14,
    85
  );

  autoTable(doc, {
    startY: 100,
    head: [["Metric", "Value"]],
    body: [
      ["Total Logs", analytics.totalLogs],
      ["Verified Logs", analytics.verifiedCount],
      ["Tampered Logs", analytics.tamperedCount],
      ["Total Blocks", analytics.totalBlocks],
    ],
  });

  doc.save("Blockchain_Report.pdf");
};




  /* ===========================
     GET ROLE FROM TOKEN
  =========================== */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      setRole(decoded.role);
    }
  }, []);

  useEffect(() => {

  const socket = io("http://localhost:5000");

  // ✅ DEBUG: check connection
  socket.on("connect", () => {
    console.log("🟢 Socket Connected:", socket.id);
  });

  // ✅ REAL ALERT
 socket.on("blockchain_attack", (data) => {

  if (data.severity === "CRITICAL") {
    setAlertType("danger");
  } else if (data.severity === "MEDIUM") {
    setAlertType("warning");
  } else {
    setAlertType("success");
  }

  setAlertMessage(data.message);

  setChainStatus(false);

  setTimeout(() => {
    setAlertMessage(null);
  }, 8000);
});

  return () => socket.disconnect();

}, []);
  /* ===========================
     FETCH BLOCKCHAIN STATUS
  =========================== */
  const fetchChainStatus = async () => {
    try {
      const res = await API.get("/logs/verify-chain");
      setChainStatus(res.data.isValid);
    } catch {
      setChainStatus(false);
    } finally {
      setLoadingStatus(false);
    }
  };

  /* ===========================
     FETCH ANALYTICS
  =========================== */
  const fetchAnalytics = async () => {
    try {
      const res = await API.get("/logs/analytics");
      setAnalytics(res.data.analytics);
    } catch {
      setAnalytics(null);
    }
  };

  useEffect(() => {
    fetchChainStatus();
    fetchAnalytics();

    const interval = setInterval(() => {
      fetchChainStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const chartData = analytics
  ? [
      { name: "Verified", value: analytics.verifiedCount },
      { name: "Tampered", value: analytics.tamperedCount }
    ]
  : [];

// Line chart data
const lineData = analytics
  ? [
      { name: "Start", logs: analytics.totalLogs / 3 },
      { name: "Mid", logs: analytics.totalLogs / 2 },
      { name: "Now", logs: analytics.totalLogs }
    ]
  : [];

// Pie chart data
const pieData = analytics
  ? [
      { name: "Verified", value: analytics.verifiedCount },
      { name: "Tampered", value: analytics.tamperedCount }
    ]
  : [];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
    {/* SECURITY ALERT BANNER */}
    {alertMessage && (
  <div
    className={`p-4 rounded-xl mb-6 text-center font-semibold text-lg shadow-lg ${
      alertType === "success"
        ? "bg-green-600 text-white"
        : "bg-red-600 text-white animate-pulse"
    }`}
  >
    {alertMessage}
  </div>
)}

      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-10 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-purple-500">
            {role === "admin" ? "Admin Dashboard" : "Analyst Dashboard"}
          </h1>

           <p className="text-sm text-gray-400 mt-1">
         {chainStatus
         ? "🟢 System Secure • Last Verified: Just now"
          :"🔴 System Compromised • Immediate Action Required"}
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
{/* ================= ADMIN ONLY ================= */}
{role === "admin" && (
  <>
    <button
      onClick={() => navigate("/logs")}
      className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-700 transition"
    >
      View Logs
    </button>

    <button
      onClick={() => navigate("/attack-timeline")}
      className="bg-red-500 px-4 py-2 rounded-lg hover:bg-red-600 transition"
    >
      Attack Timeline
    </button>

    <button
      onClick={downloadPDF}
      className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 transition"
    >
      Download Report
    </button>

    <button
      onClick={async () => {
        try {
          await API.get("/logs/simulate-attack");

          setAlertType("danger");
          setAlertMessage("🚨 Blockchain tampering detected!");

          fetchChainStatus();

          setTimeout(() => setAlertMessage(null), 8000);
        } catch {
          setAlertType("danger");
          setAlertMessage("❌ Attack simulation failed");

          setTimeout(() => setAlertMessage(null), 5000);
        }
      }}
      className="bg-red-700 px-4 py-2 rounded-lg hover:bg-red-800 transition"
    >
      Simulate Attack
    </button>

    <button
      onClick={async () => {
        try {
          await API.get("/logs/reset-chain");

          setAlertType("success");
          setAlertMessage("✅ Blockchain restored and secure");

          setChainStatus(true);
          fetchChainStatus();

          setTimeout(() => setAlertMessage(null), 5000);
        } catch {
          setAlertType("danger");
          setAlertMessage("❌ Reset failed");

          setTimeout(() => setAlertMessage(null), 5000);
        }
      }}
      className="bg-yellow-600 px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
    >
      Reset Chain
    </button>

    <button
      onClick={() => navigate("/tamper-history")}
      className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700 transition"
    >
      Tamper History
    </button>
  </>
)}

{/* ================= ALL ROLES ================= */}
{(role === "admin" || role === "analyst" || role === "auditor" || role === "user") && (
  <>
    <button
      onClick={() => navigate("/blockchain")}
      className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700 transition"
    >
      View Blockchain
    </button>

    <button
      onClick={() => navigate("/merkle-tree")}
      className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 transition"
    >
      View Merkle Tree
    </button>
  </>
)}

{/* ================= LOGOUT (FOR ALL) ================= */}
<button
  onClick={logout}
  className="bg-gray-700 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
>
  Logout
</button>

        </div>
      </div>

      {/* ================= BLOCKCHAIN STATUS ================= */}
      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg mb-8 border-l-4 border-green-500">
        <h2 className="text-xl font-semibold mb-4 text-blue-400">
          Blockchain Integrity Status
        </h2>

        {loadingStatus ? (
          <p className="text-gray-400">Checking blockchain...</p>
        ) : chainStatus ? (
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-green-400 font-semibold">
              Blockchain Secure
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-red-400 font-semibold">
              Blockchain Corrupted
            </span>
          </div>
        )}
      </div>

      {/* ================= ANALYTICS + CHART (ADMIN + ANALYST ONLY) ================= */}
      {analytics && (role === "admin" || role === "analyst") && (
        <>
          <div className="grid md:grid-cols-5 gap-6 mb-10">
          <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-6 rounded-2xl shadow-lg hover:scale-105 transition">
            <h2 className="text-sm text-gray-200">Total Logs</h2>
             <p className="text-3xl font-bold">{analytics.totalLogs}</p>
           </div>

            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 rounded-2xl shadow-lg hover:scale-105 transition">
                <h2 className="text-sm text-gray-200">Verified Logs</h2>
                <p className="text-3xl font-bold">{analytics.verifiedCount}</p>
            </div>

            <div className="bg-gradient-to-r from-red-500 to-pink-600 p-6 rounded-2xl shadow-lg hover:scale-105 transition">
                <h2 className="text-sm text-gray-200">Tampered Logs</h2>
                <p className="text-3xl font-bold">{analytics.tamperedCount}</p>
            </div>

            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-6 rounded-2xl shadow-lg hover:scale-105 transition">
                <h2 className="text-sm text-gray-200">Total Blocks</h2>
                <p className="text-3xl font-bold">{analytics.totalBlocks}</p>
            </div>

            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-6 rounded-2xl shadow-lg hover:scale-105 transition">
              <h2>Merkle Root</h2>
              <p className="text-yellow-400 break-all text-sm">
                {analytics.merkleRoot}
              </p>
            </div>
          </div>

          
          {/* ================= ACTIVITY ================= */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg mb-6">
              <h2 className="text-lg font-semibold text-blue-400 mb-4">
              Recent Activity
               </h2>

            <ul className="space-y-2 text-sm text-gray-300">
                <li>✔ Logs Verified Successfully</li>
                <li>🔐 New Block Added</li>
                <li>⚡ Real-time Monitoring Active</li>
                <li>🛡 Blockchain Integrity Maintained</li>
            </ul>
          </div>

      {/* ================= CHART ================= */}
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold mb-6 text-purple-400">
              Log Verification Overview
              </h2>

            <ResponsiveContainer width="100%" height={300}>
              <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
       {/* ================= ADVANCED CHARTS ================= */}
<div className="grid md:grid-cols-2 gap-6 mt-6">

  {/* LINE CHART */}
  <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
    <h2 className="text-lg font-semibold text-blue-400 mb-4">
      Logs Activity Trend
    </h2>

    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={lineData}>
        <CartesianGrid stroke="#444" />
        <XAxis dataKey="name" stroke="#aaa" />
        <YAxis stroke="#aaa" />
        <Tooltip />
        <Line type="monotone" dataKey="logs" stroke="#60a5fa" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
  </div>

  {/* PIE CHART */}
  <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
    <h2 className="text-lg font-semibold text-purple-400 mb-4">
      Log Status Distribution
    </h2>

    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie 
  data={pieData} 
  dataKey="value" 
  outerRadius={90} 
  labelLine={false}
>
          <Cell fill="#22c55e" />
          <Cell fill="#ef4444" />
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  </div>

    </div>
</div>

   
  );
}

export default Dashboard;