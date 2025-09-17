import { pool } from '../config/database.js';

export async function bookTestDrive({ user_id, vehicle_id, datetime }) {
  const [res] = await pool.query(
    'INSERT INTO test_drives (user_id, vehicle_id, datetime, status) VALUES (?,?,?,?)',
    [user_id, vehicle_id, datetime, 'requested']
  );
  return res.insertId;
}
