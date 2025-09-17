// backend/models/Payment.js (Full Final Code)

import { pool } from '../config/database.js';

export async function createPayment({ booking_id, upi_id, amount=0, status='pending', proof_path=null }, db = pool) {
  const [res] = await db.query(
    'INSERT INTO payments (booking_id, upi_id, amount, status, proof_path) VALUES (?,?,?,?,?)',
    [booking_id, upi_id, amount, status, proof_path]
  );
  return res.insertId;
}

export async function markPaymentStatus(payment_id, status, db = pool) {
  await db.query('UPDATE payments SET status=? WHERE payment_id=?', [status, payment_id]);
}

export async function getPayment(payment_id) {
  const [rows] = await pool.query('SELECT * FROM payments WHERE payment_id=?', [payment_id]);
  return rows[0];
}