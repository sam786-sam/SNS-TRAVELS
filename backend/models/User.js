// backend/models/User.js (Super-Debug Version)
import { pool } from '../config/database.js';
import bcrypt from 'bcrypt';

export async function createUser({ full_name, email, phone, password, role='customer' }) {
  console.log('[USER MODEL] Hashing password...');
  const password_hash = await bcrypt.hash(password, 10);
  console.log('[USER MODEL] Password hashed successfully. Hash:', password_hash);
  console.log('[USER MODEL] Inserting user into database...');
  const [res] = await pool.query(
    'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?,?,?,?,?)',
    [full_name, email, phone, password_hash, role]
  );
  console.log('[USER MODEL] User inserted. Insert ID:', res.insertId);
  return res.insertId;
}
// ... (findUserByEmail, getUserById, updateUser remain the same)
export async function findUserByEmail(email) { const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]); return rows[0]; }
export async function getUserById(id) { const [rows] = await pool.query('SELECT user_id, full_name, email, phone, role, address, profile_image FROM users WHERE user_id=?', [id]); return rows[0]; }
export async function updateUser(id, fields) {
  const keys = Object.keys(fields);
  if (keys.length === 0) return;
  const updates = keys.map(k => `${k}=?`).join(', ');
  const values = [...Object.values(fields), id];
  await pool.query(`UPDATE users SET ${updates} WHERE user_id=?`, values);
}