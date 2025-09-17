// backend/controllers/paymentController.js (Definitive, Final, Corrected Version)

// --- THIS IS THE FIX ---
// There is now only ONE import statement at the top of the file.
import { buildUpiUri, generateQrDataUrl } from '../utils/qrGenerator.js';
import { createPayment, markPaymentStatus, getPayment } from '../models/Payment.js';

/**
 * Generates a temporary QR code for the checkout page.
 * This does NOT create a payment record in the database.
 */
export async function generateQrCtrl(req, res) {
    try {
        const { amount, note } = req.body;
        if (!amount) {
            return res.status(400).json({ error: 'Amount is required' });
        }
        
        const upiUri = buildUpiUri({ vpa: process.env.UPI_VPA, name: process.env.UPI_NAME, amount, note });
        const qr = await generateQrDataUrl(upiUri);
        res.json({ upiUri, qr });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

/**
 * Creates a UPI payment record and QR code.
 * NOTE: This is no longer used in the main "Pay-to-Book" flow but is kept for potential future use.
 */
export async function createUpiPayment(req, res) {
    try {
        const { booking_id, amount } = req.body;
        if (!booking_id || !amount) return res.status(400).json({ error: 'booking_id & amount are required' });
        const payment_id = await createPayment({ booking_id, upi_id: process.env.UPI_VPA, amount });
        const upiUri = buildUpiUri({ vpa: process.env.UPI_VPA, name: process.env.UPI_NAME, amount, note: `Booking #${booking_id}` });
        const qr = await generateQrDataUrl(upiUri);
        res.json({ payment_id, upiUri, qr });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

/**
 * Updates the status of a payment (for admin use).
 */
export async function setPaymentStatus(req, res) {
    try {
        const { status } = req.body;
        await markPaymentStatus(req.params.id, status);
        res.json({ message: 'Payment status updated.' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}

/**
 * Retrieves a single payment record by its ID.
 */
export async function getPaymentCtrl(req, res) {
    try {
        const row = await getPayment(req.params.id);
        if (!row) {
            return res.status(404).json({ error: 'Payment not found.' });
        }
        res.json(row);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}