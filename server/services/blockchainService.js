const crypto = require("crypto");
const { buildMerkleTree } = require("./merkleService");

const BLOCK_SIZE = 5;
const DIFFICULTY = 4;

let globalBlockchain = [];

/* ===========================
   HASH FUNCTION
=========================== */
const calculateHash = (block) => {
  return crypto
    .createHash("sha256")
    .update(
      block.index +
      block.previousHash +
      block.merkleRoot +
      block.timestamp +
      block.nonce
    )
    .digest("hex");
};

/* ===========================
   MINE BLOCK
=========================== */
const mineBlock = (block) => {
  const target = "0".repeat(DIFFICULTY);
  let hash = "";
  let startTime = Date.now();

  while (true) {
    hash = calculateHash(block);

    if (hash.startsWith(target)) {
      break;
    }

    block.nonce++;
  }

  const endTime = Date.now();

  block.blockHash = hash;
  block.miningTime = ((endTime - startTime) / 1000).toFixed(2) + "s";
  block.difficulty = DIFFICULTY;

  return block;
};

/* ===========================
   BUILD BLOCKCHAIN
=========================== */
const buildBlockchain = (logs) => {

  if (globalBlockchain.length > 0) {
    return globalBlockchain;
  }

  const blocks = [];
  let previousHash = "0";

  for (let i = 0; i < logs.length; i += BLOCK_SIZE) {
    const chunk = logs.slice(i, i + BLOCK_SIZE);

    const hashes = chunk.map(log => log.log_hash);
    const merkleRoot = buildMerkleTree(hashes);

    let block = {
      index: blocks.length,
      previousHash,
      merkleRoot,
      timestamp: chunk[0]?.created_at || new Date().toISOString(),
      nonce: 0
    };

    block = mineBlock(block);

    previousHash = block.blockHash;
    blocks.push(block);
  }

  globalBlockchain = blocks;

  return globalBlockchain;
};

/* ===========================
   VERIFY BLOCKCHAIN
=========================== */
const verifyBlockchain = (blocks) => {

  const target = "0".repeat(DIFFICULTY);

  for (let i = 0; i < blocks.length; i++) {

    const block = blocks[i];

    const recalculatedHash = calculateHash(block);

    if (
      recalculatedHash !== block.blockHash ||
      !block.blockHash.startsWith(target)
    ) {
      return { isValid: false };
    }

    if (i > 0 && block.previousHash !== blocks[i - 1].blockHash) {
      return { isValid: false };
    }
  }

  return { isValid: true };
};

/* ===========================
   RESET BLOCKCHAIN
=========================== */
const resetBlockchain = () => {
  globalBlockchain = [];
};

module.exports = {
  buildBlockchain,
  verifyBlockchain,
  resetBlockchain
};