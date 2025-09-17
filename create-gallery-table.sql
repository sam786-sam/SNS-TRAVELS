-- Create vehicle gallery table for multiple images
CREATE TABLE IF NOT EXISTS vehicle_gallery (
    gallery_id INT PRIMARY KEY AUTO_INCREMENT,
    vehicle_id INT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
);

-- Add index for better performance
CREATE INDEX idx_vehicle_gallery_vehicle_id ON vehicle_gallery(vehicle_id);
CREATE INDEX idx_vehicle_gallery_order ON vehicle_gallery(vehicle_id, display_order);