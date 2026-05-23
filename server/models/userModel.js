const pool = require('../config/db');

const createUser = async (userData) => {
  const { id, username, email, passwordHash, publicKey, role } = userData;

  const query = `
    INSERT INTO users (id, username, email, password_hash, public_key, role)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, username, email, role, created_at
  `;

  const values = [
    id,
    username,
    email,
    passwordHash,
    publicKey,
    role || 'analyst'   // 🔥 default safe
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail
};