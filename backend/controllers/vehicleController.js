// backend/controllers/vehicleController.js (Definitive, Corrected Version)

import { createVehicle, listVehicles, getVehicleById, updateVehicle, deleteVehicle } from '../models/Vehicle.js';
import { addGalleryImages, getGalleryImages, replaceGalleryImages } from '../models/VehicleGallery.js';

export async function listVehiclesCtrl(req, res) {
  try {
    const vehicles = await listVehicles(req.query);
    res.json(vehicles);
  } catch (e) {
    res.status(500).json({ error: 'Failed to retrieve vehicle list.' });
  }
}

export async function getVehicleCtrl(req, res) {
  try {
    const v = await getVehicleById(req.params.id);
    if (!v) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    
    // --- THIS IS THE CRITICAL FIX ---
    // This new logic correctly handles the 'specs' data.
    let specsObj = {};
    if (v.specs) { // 1. Check if the specs field exists.
      if (typeof v.specs === 'object' && v.specs !== null) {
        // 2. If it's already an object (auto-parsed by the DB driver), use it directly.
        specsObj = v.specs;
      } else if (typeof v.specs === 'string') {
        // 3. If it's a string, try to parse it.
        try {
          specsObj = JSON.parse(v.specs);
        } catch (parseError) {
          console.warn(`Failed to parse specs for vehicle ID ${v.vehicle_id}:`, v.specs);
          // On error, specsObj remains an empty object, preventing crashes.
        }
      }
    }
    // 4. Assign the sanitized and parsed object back to the vehicle.
    v.specs = specsObj;

    const gallery = await getGalleryImages(v.vehicle_id);
    res.json({ ...v, gallery });

  } catch (e) {
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
}


export async function createVehicleCtrl(req, res) {
  try {
    const data = req.body;
    if (req.files?.cover?.[0]) {
      data.cover_image = `/uploads/vehicles/${req.files.cover[0].filename}`;
    }
    const id = await createVehicle(data);
    if (req.files?.gallery?.length > 0) {
      const galleryPaths = req.files.gallery.map(file => `/uploads/vehicles/${file.filename}`);
      await addGalleryImages(id, galleryPaths);
    }
    res.status(201).json({ vehicle_id: id });
  } catch (e) {
    res.status(500).json({ error: 'Failed to create vehicle.' });
  }
}

export async function updateVehicleCtrl(req, res) {
  try {
    const fields = req.body;
    if (req.files?.cover?.[0]) {
      fields.cover_image = `/uploads/vehicles/${req.files.cover[0].filename}`;
    }
    await updateVehicle(req.params.id, fields);
    if (req.files?.gallery?.length > 0) {
      const galleryPaths = req.files.gallery.map(file => `/uploads/vehicles/${file.filename}`);
      await replaceGalleryImages(req.params.id, galleryPaths);
    }
    res.json({ message: 'Vehicle updated successfully' });
  } catch (e) {
    console.error('CRITICAL ERROR in updateVehicleCtrl:', e);
    res.status(500).json({ error: 'Failed to update vehicle.' });
  }
}

export async function deleteVehicleCtrl(req, res) {
  try {
    await deleteVehicle(req.params.id);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete vehicle.' });
  }
}