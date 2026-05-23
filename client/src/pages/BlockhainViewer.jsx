import { useEffect, useState } from "react";
import API from "../services/api";

function BlockchainViewer() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH BLOCKCHAIN =================
const fetchBlockchain = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await API.get("/logs/blockchain", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setBlocks(res.data.data || []);
  } catch (error) {
    console.error("Failed to fetch blockchain");
  } finally {
    setLoading(false);
  }
};

// ================= LIVE BLOCKCHAIN REFRESH =================
useEffect(() => {

  // first load
  fetchBlockchain();

  // refresh every 3 seconds
  const interval = setInterval(() => {
    fetchBlockchain();
  }, 3000);

  return () => clearInterval(interval);

}, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold text-blue-400 mb-10">
        Blockchain Explorer
      </h1>

      {loading ? (
        <p className="text-gray-400">Loading blocks...</p>
      ) : blocks.length === 0 ? (
        <p className="text-gray-400">No blocks available.</p>
      ) : (
        <div className="space-y-10">
          {blocks.map((block, index) => (
            <div key={block.index}>

              {/* Chain Arrow */}
              {index !== 0 && (
                <div className="flex justify-center text-gray-500 text-2xl mb-4 animate-bounce">
                  ↓
                </div>
              )}

              <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl hover:scale-[1.01] transition-transform duration-300">

                {/* Block Header */}
                <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                  <h2 className="text-lg font-semibold text-purple-400">
                    Block #{block.index}
                  </h2>

                  <div className="flex items-center gap-3 text-xs">
                    <span className="bg-green-600/20 text-green-400 px-3 py-1 rounded-full">
                      Proof-of-Work Verified
                    </span>

                    <span className="text-gray-400">
                      {new Date(block.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 text-sm">

                  {/* Left Column */}
                  <div className="space-y-4">

                    <div>
                      <span className="text-gray-400">Previous Hash</span>
                      <p className="text-yellow-400 break-all">
                        {block.previousHash}
                      </p>
                    </div>

                    <div>
                      <span className="text-gray-400">Merkle Root</span>
                      <p className="text-green-400 break-all">
                        {block.merkleRoot}
                      </p>
                    </div>

                    <div>
                      <span className="text-gray-400">Block Hash</span>
                      <p className="text-blue-400 break-all">
                        {block.blockHash}
                      </p>
                    </div>

                  </div>

                  {/* Right Column - Mining Details */}
                  <div className="space-y-4">

                    <div>
                      <span className="text-gray-400">Nonce</span>
                      <p className="text-purple-400">
                        {block.nonce}
                      </p>
                    </div>

                    <div>
                      <span className="text-gray-400">Difficulty</span>
                      <p className="text-red-400">
                        {block.difficulty} Leading Zeros
                      </p>

                      <div className="w-full bg-gray-700 h-2 rounded mt-2">
                        <div
                          className="bg-red-500 h-2 rounded"
                          style={{
                            width: `${block.difficulty * 10}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <span className="text-gray-400">Mining Time</span>
                      <p className="text-orange-400">
                        {block.miningTime}
                      </p>
                    </div>

                  </div>

                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BlockchainViewer;