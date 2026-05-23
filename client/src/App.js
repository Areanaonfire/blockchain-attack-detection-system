import { BrowserRouter, Routes, Route } from "react-router-dom";
import AttackTimeline from "./pages/AttackTimeline";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import LogViewer from "./pages/LogViewer";
import TamperEvents from "./pages/TamperEvents";
import BlockchainViewer from "./pages/BlockchainViewer";
import MerkleTreeViewer from "./pages/MerkleTreeViewer";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/logs"
          element={
            <ProtectedRoute>
              <LogViewer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tamper-history"
          element={
            <ProtectedRoute>
              <TamperEvents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blockchain"
          element={
            <ProtectedRoute>
              <BlockchainViewer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/merkle-tree"
          element={
            <ProtectedRoute>
              <MerkleTreeViewer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attack-timeline"
          element={
            <ProtectedRoute>
               <AttackTimeline />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;