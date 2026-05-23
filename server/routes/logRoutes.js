const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getLogs,
  getTamperEvents,
  getMerkleRoot,
  getBlockchain,
  verifyChain,
  getMerkleTree,
  getAnalytics,
  simulateAttack,
  resetChain
} = require("../controllers/logController");

/* ===========================
   ADMIN ONLY
=========================== */
router.get("/", verifyToken, authorizeRoles("admin"), getLogs);
router.get("/tamper-history", verifyToken, authorizeRoles("admin"), getTamperEvents);

/* ===========================
   ADMIN + ANALYST
=========================== */
router.get("/analytics", verifyToken, authorizeRoles("admin", "analyst"), getAnalytics);

/* ===========================
   ADMIN + ANALYST + AUDITOR
=========================== */
router.get("/blockchain", verifyToken, authorizeRoles("admin", "analyst", "auditor"), getBlockchain);
router.get("/verify-chain", verifyToken, authorizeRoles("admin", "analyst", "auditor"), verifyChain);
router.get("/merkle-tree", verifyToken, authorizeRoles("admin", "analyst", "auditor"), getMerkleTree);

/* ===========================
   ALL AUTHENTICATED USERS
=========================== */
router.get("/merkle-root", verifyToken, getMerkleRoot);

/* ===========================
   BLOCKCHAIN TESTING (ADMIN ONLY 🔥 IMPORTANT)
=========================== */
router.get("/simulate-attack", verifyToken, authorizeRoles("admin"), simulateAttack);
router.get("/reset-chain", verifyToken, authorizeRoles("admin"), resetChain);

module.exports = router;