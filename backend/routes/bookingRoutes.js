// backend/routes/bookingRoutes.js (Full Final Code)

import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { upload } from '../config/multerConfig.js';
import {
    createBookingCtrl, createBookingWithPaymentCtrl,
    getMyPurchases, getMyTestDrives,
    adminGetAllBookings, adminGetAllTestDrives,
    setBookingStatus, deleteBookingCtrl
} from '../controllers/bookingController.js';

const router = Router();
router.post('/', auth, createBookingCtrl);
const paymentUpload = upload.single('paymentProof');
router.post('/create-with-payment', auth, (req, res, next) => { req.uploadFolder = 'uploads/payments'; next(); }, paymentUpload, createBookingWithPaymentCtrl);
router.get('/me/purchases', auth, getMyPurchases);
router.get('/me/test-drives', auth, getMyTestDrives);
router.get('/', auth, requireRole('admin'), adminGetAllBookings);
router.get('/test-drives', auth, requireRole('admin'), adminGetAllTestDrives);
router.patch('/:id/status', auth, requireRole('admin'), setBookingStatus);
router.delete('/:id', auth, requireRole('admin'), deleteBookingCtrl);
export default router;