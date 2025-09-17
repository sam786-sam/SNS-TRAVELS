import { pool } from '../config/database.js';

export async function getDashboardStats() {
  const conn = await pool.getConnection();
  try {
    const [[{ total_users }]] = await conn.query('SELECT COUNT(*) total_users FROM users');
    const [[{ total_vehicles }]] = await conn.query('SELECT COUNT(*) total_vehicles FROM vehicles');
    const [[{ total_bookings }]] = await conn.query('SELECT COUNT(*) total_bookings FROM bookings');
    const [[{ total_revenue }]] = await conn.query("SELECT IFNULL(SUM(amount),0) total_revenue FROM payments WHERE status='captured'");
    return { total_users, total_vehicles, total_bookings, total_revenue };
  } finally { conn.release(); }
}
