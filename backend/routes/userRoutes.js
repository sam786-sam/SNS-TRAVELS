import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getMe, updateMe } from '../controllers/userController.js';

const router = Router();
router.get('/me', auth, getMe);
router.post('/update', auth, updateMe);

export default router;
