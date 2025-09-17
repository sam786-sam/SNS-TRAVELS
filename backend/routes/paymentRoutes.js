// backend/routes/paymentRoutes.js (Definitive "Pay-to-Book" Version)
import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { generateQrCtrl, setPaymentStatus, getPaymentCtrl } from '../controllers/paymentController.js';

const router = Router();

// New endpoint for generating a temporary QR code on the checkout page
router.post('/generate-qr', auth, generateQrCtrl);

router.get('/:id', auth, getPaymentCtrl);
router.patch('/:id/status', auth, requireRole('admin'), setPaymentStatus);

export default router;