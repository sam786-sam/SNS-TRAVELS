// backend/models/Booking.js (Full Final Code)

import { pool } from '../config/database.js';

export async function createBooking({ user_id, vehicle_id, booking_type, amount, datetime = null }) {
  const [res] = await pool.query(
    'INSERT INTO bookings (user_id, vehicle_id, booking_type, status, amount, test_drive_datetime) VALUES (?,?,?,?,?,?)',
    [user_id, vehicle_id, booking_type, 'pending', amount || 0, datetime]
  );
  return res.insertId;
}

export async function getUserBookingsByType(user_id, booking_type) {
  const [rows] = await pool.query(
    `SELECT b.*, v.title AS vehicle_title 
     FROM bookings b 
     LEFT JOIN vehicles v ON v.vehicle_id = b.vehicle_id 
     WHERE b.user_id = ? AND b.booking_type = ? 
     ORDER BY b.created_at DESC`, [user_id, booking_type]
  );
  return rows;
}

export async function getAllBookings(filters = {}) {
    const where = [];
    const args = [];
    if (filters.type) {
        where.push('b.booking_type = ?');
        args.push(filters.type);
    }
    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(`
    SELECT 
      b.booking_id, b.booking_type, b.status, b.created_at, b.test_drive_datetime,
      u.full_name AS user_name, u.phone AS user_phone,
      v.title AS vehicle_title, v.cover_image AS vehicle_image,
      p.amount AS paid_amount, p.proof_path
    FROM bookings b
    LEFT JOIN users u ON b.user_id = u.user_id
    LEFT JOIN vehicles v ON b.vehicle_id = v.vehicle_id
    LEFT JOIN payments p ON b.booking_id = p.booking_id
    ${whereClause}
    ORDER BY b.created_at DESC
  `, args);
    return rows;
}
export async function updateBookingStatus(id, status) {
    await pool.query('UPDATE bookings SET status=? WHERE booking_id=?', [status, id]);
}
export async function deleteBooking(id) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM payments WHERE booking_id = ?', [id]);
        await conn.query('DELETE FROM bookings WHERE booking_id = ?', [id]);
        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}