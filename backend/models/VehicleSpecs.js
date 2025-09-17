import { pool } from '../config/database.js';

export async function upsertVehicleSpecs(vehicle_id, specs) {
  const [rows] = await pool.query('SELECT vehicle_id FROM vehicle_specs WHERE vehicle_id=?', [vehicle_id]);
  const cols = Object.keys(specs);
  const vals = cols.map(k => specs[k]);
  if (rows.length) {
    await pool.query(`UPDATE vehicle_specs SET ${cols.map(k=>`${k}=?`).join(', ')} WHERE vehicle_id=?`, [...vals, vehicle_id]);
  } else {
    await pool.query(`INSERT INTO vehicle_specs (vehicle_id, ${cols.join(',')}) VALUES (?, ${cols.map(()=>'?').join(',')})`, [vehicle_id, ...vals]);
  }
}

export async function getVehicleSpecs(vehicle_id) {
  const [rows] = await pool.query('SELECT * FROM vehicle_specs WHERE vehicle_id=?', [vehicle_id]);
  return rows[0] || {};
}
