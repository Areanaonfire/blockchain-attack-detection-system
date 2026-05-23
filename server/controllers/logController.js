const { sendAlertEmail } = require("../services/emailService");
const { buildBlockchain, verifyBlockchain, resetBlockchain } = require("../services/blockchainService");
const { generateHash } = require("../services/hashService");
const { buildMerkleTree } = require("../services/merkleService");
const { getAllLogs } = require("../models/logModel");
const pool = require("../config/db");
const { v4: uuidv4 } = require("uuid");

/* ===========================
   GET ALL LOGS + VERIFY HASH
=========================== */
const getLogs = async (req, res, next) => {
  try {

    const logs = await getAllLogs();
    const verifiedLogs = [];

    for (const log of logs) {

      const payload = {
        userId: log.user_id,
        action: log.action
      };

      const recalculatedHash = generateHash(payload);
      const isTampered = recalculatedHash !== log.log_hash;

      if (isTampered) {
        try {
          await pool.query(
            `
            INSERT INTO tamper_events (id, log_id, reason)
            VALUES ($1, $2, $3)
            `,
            [uuidv4(), log.id, "Hash mismatch detected"]
          );
        } catch (err) {}
      }

      verifiedLogs.push({
        ...log,
        status: isTampered ? "Tampered" : "Verified"
      });
    }

    res.status(200).json({
      success: true,
      data: verifiedLogs
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   GET TAMPER HISTORY
=========================== */
const getTamperEvents = async (req, res, next) => {
  try {

    const result = await pool.query(
      `
    SELECT 
      t.*, 
      COALESCE(l.action, 'SYSTEM EVENT') as action
    FROM tamper_events t
    LEFT JOIN logs l ON t.log_id = l.id
    ORDER BY t.detected_at DESC
      `
    );

    res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   GET MERKLE ROOT
=========================== */
const getMerkleRoot = async (req, res, next) => {
  try {

    const logs = await getAllLogs();
    const hashes = logs.map(log => log.log_hash);

    const merkleRoot = buildMerkleTree(hashes);

    res.status(200).json({
      success: true,
      merkleRoot
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   GET BLOCKCHAIN
=========================== */
const getBlockchain = async (req, res, next) => {
  try {

    const logs = await getAllLogs();
    const blockchain = buildBlockchain(logs);

    res.status(200).json({
      success: true,
      data: blockchain
    });

  } catch (error) {
    next(error);
  }
};


/* ===========================
   VERIFY BLOCKCHAIN
=========================== */
const verifyChain = async (req, res, next) => {
  try {
    const logs = await getAllLogs();
    const blockchain = buildBlockchain(logs);

    const result = verifyBlockchain(blockchain);

    // 🔥 AUTO ALERT WITH SEVERITY + ANTI-SPAM
    if (!result.isValid) {

      if (!global.blockchainAlertSent) {

        global.blockchainAlertSent = true;

        const io = req.app.get("io");

        const severity = "CRITICAL";

        // 🔴 REAL-TIME SOCKET ALERT
        io.emit("blockchain_attack", {
          message: "🚨 CRITICAL: Blockchain Integrity Compromised!",
          severity,
          time: new Date()
        });

        // 📧 EMAIL ALERT
        await sendAlertEmail(
`🚨 CRITICAL ALERT

Blockchain integrity has been compromised.

Severity: CRITICAL
Action Required: Immediate investigation
Time: ${new Date().toLocaleString()}`
        );

        console.log("🚨 CRITICAL ALERT TRIGGERED");
      }

    } else {
      // ✅ Reset flag when system becomes safe again
      global.blockchainAlertSent = false;
    }

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error("❌ verifyChain error:", error.message);
    next(error);
  }
};

/* ===========================
   GET MERKLE TREE
=========================== */
const getMerkleTree = async (req, res, next) => {
  try {

    const logs = await getAllLogs();
    const hashes = logs.map(log => log.log_hash);

    if (hashes.length === 0) {
      return res.json({ success: true, tree: [] });
    }

    let levels = [];
    let currentLevel = hashes;

    levels.push(currentLevel);

    while (currentLevel.length > 1) {

      const nextLevel = [];

      for (let i = 0; i < currentLevel.length; i += 2) {

        if (i + 1 < currentLevel.length) {

          const combined = currentLevel[i] + currentLevel[i + 1];

          const hashed = require("crypto")
            .createHash("sha256")
            .update(combined)
            .digest("hex");

          nextLevel.push(hashed);

        } else {
          nextLevel.push(currentLevel[i]);
        }
      }

      levels.push(nextLevel);
      currentLevel = nextLevel;
    }

    res.status(200).json({
      success: true,
      tree: levels.reverse()
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   GET ANALYTICS
=========================== */
const getAnalytics = async (req, res, next) => {
  try {

    const logs = await getAllLogs();

    const totalLogs = logs.length;
    let tamperedCount = 0;

    for (const log of logs) {

      const payload = {
        userId: log.user_id,
        action: log.action
      };

      const recalculatedHash = generateHash(payload);

      if (recalculatedHash !== log.log_hash) {
        tamperedCount++;
      }
    }

    const verifiedCount = totalLogs - tamperedCount;

    const blockchain = buildBlockchain(logs);

    const totalBlocks = blockchain.length;

    const hashes = logs.map(log => log.log_hash);
    const merkleRoot = hashes.length > 0 ? buildMerkleTree(hashes) : null;

    res.status(200).json({
      success: true,
      analytics: {
        totalLogs,
        verifiedCount,
        tamperedCount,
        totalBlocks,
        merkleRoot
      }
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   SIMULATE ATTACK
=========================== */
const simulateAttack = async (req, res, next) => {
  try {

    const logs = await getAllLogs();
    const blockchain = buildBlockchain(logs);

  if (blockchain.length > 1) {
    blockchain[1].blockHash = "ATTACKED_BLOCK_HASH";
  }

    /* 🔥 ADD THIS BLOCK BELOW */
    if (logs.length > 0) {
    await pool.query(
    `UPDATE logs SET log_hash = 'TAMPERED_HASH' WHERE id = $1`,
    [logs[0].id]
    );
  }

    const result = verifyBlockchain(blockchain);

    // ✅ FIX: USE VALID LOG ID
    const logId = logs.length > 0 ? logs[0].id : null;

    // 🔥 STORE EVENT
    await pool.query(
      `
      INSERT INTO tamper_events (id, log_id, reason)
      VALUES ($1, $2, $3)
      `,
      [uuidv4(), logId, "Simulated Blockchain Attack"]
    );

    // 🔥 REAL TIME ALERT
    const io = req.app.get("io");

    io.emit("blockchain_attack", {
      message: "🚨 Blockchain Tampering Detected!",
      time: new Date()
    });
    await sendAlertEmail(
  `🚨 CRITICAL ALERT

     Simulated blockchain attack triggered.

     Severity: CRITICAL
    Time: ${new Date().toLocaleString()}`
   );

    res.json({
      success: true,
      attacked: true,
      isValid: result.isValid
    });

  } catch (error) {
    console.error("❌ simulateAttack error:", error); // 🔥 ADD THIS (debug)
    next(error);
  }
};

/* ===========================
   RESET BLOCKCHAIN
=========================== */
const resetChain = async (req, res, next) => {
  try {

    resetBlockchain();

    res.json({
      success: true,
      message: "Blockchain reset successfully"
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLogs,
  getTamperEvents,
  getMerkleRoot,
  getBlockchain,
  verifyChain,
  getMerkleTree,
  getAnalytics,
  simulateAttack,
  resetChain
};