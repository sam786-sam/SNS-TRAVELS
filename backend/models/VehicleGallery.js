// backend/models/VehicleGallery.js - Handle vehicle gallery images

import { pool } from '../config/database.js';

export async function addGalleryImages(vehicleId, imagePaths) {
    if (!imagePaths || imagePaths.length === 0) return;
    
    const values = imagePaths.map((path, index) => [vehicleId, path, index]);
    const placeholders = values.map(() => '(?, ?, ?)').join(', ');
    const flatValues = values.flat();
    
    await pool.query(
        `INSERT INTO vehicle_gallery (vehicle_id, image_path, display_order) VALUES ${placeholders}`,
        flatValues
    );
}

export async function getGalleryImages(vehicleId) {
    const [rows] = await pool.query(
        'SELECT * FROM vehicle_gallery WHERE vehicle_id = ? ORDER BY display_order ASC, created_at ASC',
        [vehicleId]
    );
    return rows || [];
}

export async function deleteGalleryImages(vehicleId) {
    await pool.query('DELETE FROM vehicle_gallery WHERE vehicle_id = ?', [vehicleId]);
}

export async function replaceGalleryImages(vehicleId, imagePaths) {
    // Delete existing images first
    await deleteGalleryImages(vehicleId);
    
    // Add new images
    if (imagePaths && imagePaths.length > 0) {
        await addGalleryImages(vehicleId, imagePaths);
    }
}