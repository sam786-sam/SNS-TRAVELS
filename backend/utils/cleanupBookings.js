// Utility script to help clean up duplicate bookings for testing
import { pool } from '../config/database.js';

export async function removeDuplicateBookings(userId, vehicleId, bookingType) {
    try {
        const [result] = await pool.query(
            'DELETE FROM bookings WHERE user_id = ? AND vehicle_id = ? AND booking_type = ?',
            [userId, vehicleId, bookingType]
        );
        console.log(`Removed ${result.affectedRows} booking(s) for user ${userId}, vehicle ${vehicleId}, type ${bookingType}`);
        return result.affectedRows;
    } catch (error) {
        console.error('Error removing duplicate bookings:', error);
        throw error;
    }
}

export async function listUserBookings(userId) {
    try {
        const [rows] = await pool.query(
            `SELECT b.*, v.title AS vehicle_title 
             FROM bookings b 
             LEFT JOIN vehicles v ON v.vehicle_id = b.vehicle_id 
             WHERE b.user_id = ? 
             ORDER BY b.created_at DESC`,
            [userId]
        );
        return rows;
    } catch (error) {
        console.error('Error listing user bookings:', error);
        throw error;
    }
}

// For CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
    const userId = process.argv[2];
    const vehicleId = process.argv[3];
    const bookingType = process.argv[4];
    
    if (!userId) {
        console.log('Usage: node cleanupBookings.js <userId> [vehicleId] [bookingType]');
        console.log('Examples:');
        console.log('  node cleanupBookings.js 1                    # List all bookings for user 1');
        console.log('  node cleanupBookings.js 1 1                  # Remove all bookings for user 1, vehicle 1');
        console.log('  node cleanupBookings.js 1 1 test_drive       # Remove test_drive booking for user 1, vehicle 1');
        process.exit(1);
    }
    
    try {
        if (vehicleId && bookingType) {
            await removeDuplicateBookings(parseInt(userId), parseInt(vehicleId), bookingType);
        } else if (vehicleId) {
            await removeDuplicateBookings(parseInt(userId), parseInt(vehicleId), 'test_drive');
            await removeDuplicateBookings(parseInt(userId), parseInt(vehicleId), 'purchase');
        } else {
            const bookings = await listUserBookings(parseInt(userId));
            console.log('User bookings:', JSON.stringify(bookings, null, 2));
        }
    } catch (error) {
        console.error('Operation failed:', error.message);
    } finally {
        process.exit(0);
    }
}