const crypto = require("crypto");

const hashPair = (a, b) => {
  return crypto
    .createHash("sha256")
    .update(a + b)
    .digest("hex");
};

const buildMerkleTree = (hashes) => {
  if (!hashes || hashes.length === 0) return null;

  let level = hashes;

  while (level.length > 1) {
    const nextLevel = [];

    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        nextLevel.push(hashPair(level[i], level[i + 1]));
      } else {
        // If odd number, duplicate last
        nextLevel.push(hashPair(level[i], level[i]));
      }
    }

    level = nextLevel;
  }

  return level[0]; // Merkle Root
};

module.exports = {
  buildMerkleTree
};