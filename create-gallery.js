// Quick script to create gallery table
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

// Load .env from backend directory
dotenv.config({ path: './backend/.env' });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'sns_travels',
  connectionLimit: 10,
  waitForConnections: true
});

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
        
        await pool.execute('CREATE INDEX IF NOT EXISTS idx_vehicle_gallery_vehicle_id ON vehicle_gallery(vehicle_id)');
        
        console.log('✅ Vehicle gallery table created successfully');
    } catch (error) {
        console.error('❌ Error creating table:', error.message);
    } finally {
        await pool.end();
    }
}

createGalleryTable();