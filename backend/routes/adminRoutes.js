import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { getDashboard } from '../controllers/adminController.js';

const router = Router();
router.get('/dashboard', auth, requireRole('admin'), getDashboard);

export default router;
