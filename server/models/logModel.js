const pool = require('../config/db');

const createLog = async (logData) => {
  const {
    id,
    userId,
    action,
    ipAddress,
    deviceInfo,
    logHash,
    digitalSignature
  } = logData;

  const query = `
    INSERT INTO logs
    (id, user_id, action, ip_address, device_info, log_hash, digital_signature)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `;

  const values = [
    id,
    userId,
    action,
    ipAddress,
    deviceInfo,
    logHash,
    digitalSignature
  ];

  await pool.query(query, values);
};

const getAllLogs = async () => {
  const result = await pool.query(
    `SELECT * FROM logs ORDER BY created_at DESC`
  );
  return result.rows;
};

module.exports = {
  createLog,
  getAllLogs
};