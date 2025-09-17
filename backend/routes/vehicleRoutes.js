// backend/routes/vehicleRoutes.js (Full Final Code)

import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { upload } from '../config/multerConfig.js';
import { createVehicleCtrl, listVehiclesCtrl, getVehicleCtrl, updateVehicleCtrl, deleteVehicleCtrl } from '../controllers/vehicleController.js';

const router = Router();
router.get('/', listVehiclesCtrl);
router.get('/:id', getVehicleCtrl);
const vehicleUpload = upload.fields([
    { name: 'cover', maxCount: 1 },
    { name: 'gallery', maxCount: 10 }  // Allow up to 10 gallery images
]);
router.post('/', auth, requireRole('admin'), (req,res,next)=>{ req.uploadFolder='uploads/vehicles'; next(); }, vehicleUpload, createVehicleCtrl);
router.put('/:id', auth, requireRole('admin'), (req,res,next)=>{ req.uploadFolder='uploads/vehicles'; next(); }, vehicleUpload, updateVehicleCtrl);
router.delete('/:id', auth, requireRole('admin'), deleteVehicleCtrl);
export default router;