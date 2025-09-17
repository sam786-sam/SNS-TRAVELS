import { pool } from '../config/database.js';

export async function saveHistoryReport(vehicle_id, file_path) {
  await pool.query('INSERT INTO vehicle_history (vehicle_id, file_path) VALUES (?,?)', [vehicle_id, file_path]);
}
