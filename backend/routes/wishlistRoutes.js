import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { addWishlist, removeWishlist, listWishlist } from '../controllers/wishlistController.js';

const router = Router();
router.get('/', auth, listWishlist);
router.post('/add', auth, addWishlist);
router.post('/:vehicle_id', auth, addWishlist);  // Keep both for compatibility
router.delete('/:vehicle_id', auth, removeWishlist);

export default router;
