import { useEffect, useState } from "react";
import API from "../services/api";

function MerkleTreeViewer() {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTree = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/logs/merkle-tree", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setTree(res.data.tree || []);
      } catch (error) {
        console.error("Failed to fetch merkle tree");
      } finally {
        setLoading(false);
      }
    };

    fetchTree();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold text-green-400 mb-10">
        Animated Merkle Tree
      </h1>

      {loading ? (
        <p className="text-gray-400">Building tree...</p>
      ) : (
        <div className="space-y-10">
          {tree.map((level, levelIndex) => (
            <div
              key={levelIndex}
              className="flex justify-center gap-6 flex-wrap transition-all duration-700"
            >
              {level.map((hash, index) => (
                <div
                  key={index}
                  className="bg-gray-800 px-4 py-3 rounded-xl shadow-lg border border-gray-700 text-xs text-blue-400 break-all hover:scale-105 transition-transform duration-300"
                >
                  {hash.slice(0, 20)}...
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MerkleTreeViewer;