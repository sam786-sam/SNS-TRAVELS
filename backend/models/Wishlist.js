// backend/models/Wishlist.js (Definitive, Final, Corrected Version)

import { pool } from '../config/database.js';

/**
 * Adds a vehicle to a user's wishlist.
 * The 'INSERT IGNORE' command prevents errors if the item is already there.
 */
export async function addToWishlist(user_id, vehicle_id) {
  await pool.query('INSERT IGNORE INTO wishlist (user_id, vehicle_id) VALUES (?,?)', [user_id, vehicle_id]);
}

/**
 * Removes a vehicle from a user's wishlist.
 */
export async function removeFromWishlist(user_id, vehicle_id) {
  await pool.query('DELETE FROM wishlist WHERE user_id=? AND vehicle_id=?', [user_id, vehicle_id]);
}

/**
 * Retrieves all vehicles from a user's wishlist.
 * It joins the 'wishlist' table with the 'vehicles' table to get the full vehicle details.
 */
export async function getWishlist(user_id) {
  const [rows] = await pool.query(
    `SELECT v.* FROM wishlist w 
     JOIN vehicles v ON v.vehicle_id = w.vehicle_id 
     WHERE w.user_id = ? ORDER BY w.created_at DESC`, [user_id]
  );
  return rows;
}