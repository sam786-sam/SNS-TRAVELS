// Quick script to create gallery table
import { pool } from './config/database.js';

async function createGalleryTable() {
    try {
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS vehicle_gallery (
                gallery_id INT PRIMARY KEY AUTO_INCREMENT,
                vehicle_id INT NOT NULL,
                image_path VARCHAR(255) NOT NULL,
                display_order INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
            )
        `);
        
        try {
            await pool.execute('CREATE INDEX idx_vehicle_gallery_vehicle_id ON vehicle_gallery(vehicle_id)');
        } catch (e) {
            // Index might already exist, ignore error
            if (!e.message.includes('Duplicate key name')) {
                console.warn('Index creation warning:', e.message);
            }
        }
        
        console.log('✅ Vehicle gallery table created successfully');
    } catch (error) {
        console.error('❌ Error creating table:', error.message);
    } finally {
        await pool.end();
    }
}

createGalleryTable();