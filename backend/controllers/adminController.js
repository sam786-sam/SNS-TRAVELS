import { getDashboardStats } from '../utils/analytics.js';

export async function getDashboard(req, res) {
  try { res.json(await getDashboardStats()); }
  catch (e) { res.status(500).json({ error: e.message }); }
}
