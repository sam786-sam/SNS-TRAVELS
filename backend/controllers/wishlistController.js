// backend/controllers/wishlistController.js (Definitive, Final, Corrected Version)

import { addToWishlist, removeFromWishlist, getWishlist } from '../models/Wishlist.js';

export async function addWishlist(req, res) {
  try {
    // Handle both URL param and body param for vehicle_id
    const vehicleId = req.params.vehicle_id || req.body.vehicle_id;
    if (!vehicleId) {
      return res.status(400).json({ error: 'vehicle_id is required' });
    }
    await addToWishlist(req.user.id, vehicleId);
    res.json({ message: 'Added to wishlist' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function removeWishlist(req, res) {
  try {
    await removeFromWishlist(req.user.id, req.params.vehicle_id);
    res.json({ message: 'Removed from wishlist' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function listWishlist(req, res) {
  try {
    const wishlistItems = await getWishlist(req.user.id);
    res.json(wishlistItems);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}