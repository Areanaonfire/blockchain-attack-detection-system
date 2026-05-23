import { useEffect, useState } from "react";
import API from "../services/api";

function BlockchainViewer() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchBlockchain();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold text-blue-400 mb-10">
        Blockchain Explorer
      </h1>

      {loading ? (
        <p className="text-gray-400">Loading blockchain...</p>
      ) : blocks.length === 0 ? (
        <p className="text-gray-400">No blocks found.</p>
      ) : (
        <div className="space-y-8">
          {blocks.map((block, index) => (
            <div key={block.index}>

              {/* Chain Arrow */}
              {index !== 0 && (
                <div className="text-center text-gray-500 text-xl mb-4">
                  ⬇
                </div>
              )}

              <div className="bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-700">

                <h2 className="text-lg font-semibold text-purple-400 mb-4">
                  Block #{block.index}
                </h2>

                <div className="text-sm space-y-2">

                  <div>
                    <span className="text-gray-400">Previous Hash:</span>
                    <p className="text-yellow-400 break-all">
                      {block.previousHash}
                    </p>
                  </div>

                  <div>
                    <span className="text-gray-400">Merkle Root:</span>
                    <p className="text-green-400 break-all">
                      {block.merkleRoot}
                    </p>
                  </div>

                  <div>
                    <span className="text-gray-400">Block Hash:</span>
                    <p className="text-blue-400 break-all">
                      {block.blockHash}
                    </p>
                  </div>

                  <div>
                    <span className="text-gray-400">Timestamp:</span>
                    <p className="text-gray-300">
                      {new Date(block.timestamp).toLocaleString()}
                    </p>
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