// backend/models/Vehicle.js (Definitive, Final, Corrected Version)

import { pool } from '../config/database.js';

// --- FIX: Add 'specs' to the list of allowed columns. ---
const ALLOWED_COLS = [
    'title', 'category', 'brand', 'model', 'year', 'price', 'fuel_type', 
    'transmission', 'mileage', 'seating_capacity', 'color', 'status', 
    'description', '`condition`', 'cover_image', 'specs'
];

export async function createVehicle(data) {
    if (!data.status) {
        data.status = 'available';
    }
    // Filter the incoming data to only include keys that are in our allowed list.
    const cols = Object.keys(data).filter(key => ALLOWED_COLS.includes(key));
    if (cols.length === 0) {
        throw new Error("No valid vehicle data provided for creation.");
    }
    // Prepare values, converting empty strings to null.
    const vals = cols.map(key => (data[key] === '' ? null : data[key]));
    const sql = `INSERT INTO vehicles (${cols.map(c => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
    const [res] = await pool.query(sql, vals);
    return res.insertId;
}

export async function listVehicles(filters = {}) {
  const where = [];
  const args = [];
  if (filters.status) { where.push("status = ?"); args.push(filters.status); }
  if (filters.category) { where.push('category = ?'); args.push(filters.category); }
  if (filters.condition) { where.push('`condition` = ?'); args.push(filters.condition); }
  const limit = Math.min(+(filters.limit || 100), 100);
  const sql = `SELECT * FROM vehicles ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT ${limit}`;
  const [rows] = await pool.query(sql, args);
  return rows || [];
}

export async function getVehicleById(id) {
  const [rows] = await pool.query('SELECT * FROM vehicles WHERE vehicle_id = ?', [id]);
  return rows[0];
}

export async function updateVehicle(id, fields, db = pool) {
    // Filter the incoming `fields` to ONLY include allowed column names.
    const keysToUpdate = Object.keys(fields)
        .filter(key => ALLOWED_COLS.includes(key) || ALLOWED_COLS.includes(`\`${key}\``));
    if (keysToUpdate.length === 0) return;
    // Build the query safely.
    const setClause = keysToUpdate.map(k => `\`${k.replace(/`/g, '')}\` = ?`).join(', ');
    // Convert empty strings to null for database compatibility.
    const values = keysToUpdate.map(k => fields[k] === '' ? null : fields[k]);
    values.push(id);
    await db.query(`UPDATE vehicles SET ${setClause} WHERE vehicle_id = ?`, values);
}

export async function deleteVehicle(id) {
  await pool.query('DELETE FROM vehicles WHERE vehicle_id = ?', [id]);
}