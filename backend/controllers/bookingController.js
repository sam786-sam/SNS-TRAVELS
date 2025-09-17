// backend/controllers/bookingController.js (Full Final Code)

import { createBooking, getUserBookingsByType, getAllBookings, updateBookingStatus, deleteBooking } from '../models/Booking.js';
import { createPayment } from '../models/Payment.js';
import { pool } from '../config/database.js';

export async function createBookingCtrl(req, res) {
  try {
    const user_id = req.user.id;
    const { vehicle_id, booking_type, amount, datetime } = req.body;
    
    if (!vehicle_id || !booking_type) {
      return res.status(400).json({ error: 'vehicle_id & booking_type are required' });
    }
    
    // Check for existing booking of the same type for this vehicle by this user
    const [existing] = await pool.query(
      'SELECT booking_id FROM bookings WHERE user_id = ? AND vehicle_id = ? AND booking_type = ?',
      [user_id, vehicle_id, booking_type]
    );
    
    if (existing.length > 0) {
      const message = booking_type === 'test_drive' 
        ? 'You have already requested a test drive for this vehicle.'
        : 'You have already made a purchase request for this vehicle.';
      return res.status(409).json({ error: message });
    }
    
    const booking_id = await createBooking({ user_id, vehicle_id, booking_type, amount: amount || 0, datetime });
    res.status(201).json({ booking_id, message: 'Request submitted successfully!' });

  } catch (e) {
    console.error('CRITICAL ERROR in createBookingCtrl:', e);
    if (e.code === 'ER_DUP_ENTRY') {
      const message = req.body.booking_type === 'test_drive'
        ? 'You have already requested a test drive for this vehicle.'
        : 'You have already made a purchase request for this vehicle.';
      return res.status(409).json({ error: message });
    }
    res.status(500).json({ error: 'An unexpected error occurred on the server.' });
  }
}

export async function createBookingWithPaymentCtrl(req, res) {
  const conn = await pool.getConnection();
  try {
    const user_id = req.user.id;
    const { vehicle_id, booking_type, amount } = req.body;
    const proofFile = req.file;
    if (!vehicle_id || !booking_type || !amount) return res.status(400).json({ error: 'Missing required fields.' });
    if (!proofFile) return res.status(400).json({ error: 'Payment proof is required.' });
    
    // Check for existing booking of the same type
    const [existing] = await conn.query(
      'SELECT booking_id FROM bookings WHERE user_id = ? AND vehicle_id = ? AND booking_type = ?',
      [user_id, vehicle_id, booking_type]
    );
    
    if (existing.length > 0) {
      const message = booking_type === 'test_drive' 
        ? 'You have already requested a test drive for this vehicle.'
        : 'You have already made a purchase request for this vehicle.';
      return res.status(409).json({ error: message });
    }
    
    const proof_path = `/uploads/payments/${proofFile.filename}`;
    await conn.beginTransaction();
    const booking_id = await createBooking({ user_id, vehicle_id, booking_type, amount });
    await createPayment({ booking_id, upi_id: process.env.UPI_VPA, amount, proof_path }, conn);
    await conn.commit();
    res.json({ message: 'Booking confirmed!' });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_DUP_ENTRY') {
      const message = req.body.booking_type === 'test_drive'
        ? 'You have already requested a test drive for this vehicle.'
        : 'You have already made a purchase request for this vehicle.';
      return res.status(409).json({ error: message });
    }
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
}

export async function getMyPurchases(req, res) {
  try { 
    const purchases = await getUserBookingsByType(req.user.id, 'purchase');
    res.json(purchases); 
  }
  catch (e) {
    console.error('CRITICAL ERROR in getMyPurchases:', e);
    res.status(500).json({ error: e.message });
  }
}

export async function getMyTestDrives(req, res) {
  try { 
    const testDrives = await getUserBookingsByType(req.user.id, 'test_drive');
    res.json(testDrives);
  }
  catch (e) {
    console.error('CRITICAL ERROR in getMyTestDrives:', e);
    res.status(500).json({ error: e.message });
  }
}

export async function adminGetAllBookings(req, res) {
  try { res.json(await getAllBookings({ type: 'purchase' })); }
  catch (e) { res.status(500).json({ error: e.message }); }
}

export async function adminGetAllTestDrives(req, res) {
  try { res.json(await getAllBookings({ type: 'test_drive' })); }
  catch (e) { res.status(500).json({ error: e.message }); }
}

export async function setBookingStatus(req, res) {
  try {
    await updateBookingStatus(req.params.id, req.body.status);
    res.json({ message: 'Status updated' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function deleteBookingCtrl(req, res) {
  try {
    await deleteBooking(req.params.id);
    res.json({ message: 'Booking and associated payments deleted successfully' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}