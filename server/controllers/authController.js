const { generateHash } = require('../services/hashService');
const { createLog } = require('../models/logModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { generateKeyPair } = require('../services/signatureService');
const { createUser, findUserByEmail } = require('../models/userModel');

require('dotenv').config();

/* ===========================
   🔥 TRACKING SYSTEMS
=========================== */
let loginAttempts = {};
let userBehavior = {};

/* ===========================
   🔥 SQL INJECTION DETECTOR
=========================== */
const detectSQLInjection = (input) => {
  if (!input) return false;

  const patterns = [
    /(\bor\b|\band\b).*=.*/i,
    /('|--|;|\/\*|\*\/)/,
    /\b(select|update|delete|insert|drop|union)\b/i
  ];

  return patterns.some((pattern) => pattern.test(input));
};

/* ===========================
   REGISTER
=========================== */
const register = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;

    const allowedRoles = ["admin", "analyst", "auditor"];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role selected"
      });
    }

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const { publicKey } = generateKeyPair();

    const newUser = await createUser({
      id: uuidv4(),
      username,
      email,
      passwordHash: hashedPassword,
      publicKey,
      role: role || 'analyst'
    });

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser,
      token
    });

  } catch (error) {
    next(error);
  }
};

/* ===========================
   LOGIN (FULL SECURITY 🔥)
=========================== */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const key = req.ip;

    if (!loginAttempts[key]) {
      loginAttempts[key] = 0;
    }

    /* ===========================
       🚨 SQL INJECTION CHECK
    ============================ */
    if (detectSQLInjection(email) || detectSQLInjection(password)) {

      const io = req.app.get("io");

      io.emit("blockchain_attack", {
        message: "🚨 SQL Injection Attempt Detected!",
        severity: "HIGH",
        time: new Date()
      });

      await createLog({
        id: uuidv4(),
        userId: null,
        action: "SQL_INJECTION_ATTEMPT",
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent'],
        logHash: generateHash({ attack: "SQL_INJECTION" }),
        digitalSignature: generateHash({ attack: "SQL_INJECTION" })
      });

      return res.status(400).json({
        success: false,
        message: "Suspicious input detected"
      });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      loginAttempts[key]++;
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    /* ===========================
       🚨 BRUTE FORCE DETECTION
    ============================ */
    if (!isMatch) {
      loginAttempts[key]++;

      if (loginAttempts[key] > 5) {
        const io = req.app.get("io");

        io.emit("blockchain_attack", {
          message: "🚨 Brute Force Attack Detected!",
          severity: "CRITICAL",
          time: new Date()
        });

        await createLog({
          id: uuidv4(),
          userId: null,
          action: "BRUTE_FORCE_ATTACK",
          ipAddress: key,
          deviceInfo: req.headers['user-agent'],
          logHash: generateHash({ attack: "BRUTE_FORCE" }),
          digitalSignature: generateHash({ attack: "BRUTE_FORCE" })
        });
      }

      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    /* ===========================
       🧠 ANOMALY DETECTION
    ============================ */
    const currentTime = new Date();
    const hour = currentTime.getHours();
    const io = req.app.get("io");

    // 🚨 Unusual login time
    if (hour < 6 || hour > 23) {
      io.emit("blockchain_attack", {
        message: "🚨 Unusual Login Time Detected!",
        severity: "MEDIUM",
        time: currentTime
      });
    }

    // 🚨 IP change detection
    if (userBehavior[user.id] && userBehavior[user.id].lastIP !== req.ip) {
      io.emit("blockchain_attack", {
        message: "🚨 Multiple IP Login Detected!",
        severity: "HIGH",
        time: currentTime
      });
    }

    // Store behavior
    userBehavior[user.id] = {
      lastIP: req.ip,
      lastLoginTime: currentTime
    };

    // Reset brute force
    loginAttempts[key] = 0;

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    /* Log success */
    const logPayload = {
      userId: user.id,
      action: "LOGIN_SUCCESS"
    };

    const logHash = generateHash(logPayload);

    await createLog({
      id: uuidv4(),
      userId: user.id,
      action: logPayload.action,
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'],
      logHash,
      digitalSignature: logHash
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      role: user.role
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login
};