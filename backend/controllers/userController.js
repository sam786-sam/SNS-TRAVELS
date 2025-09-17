import { getUserById, updateUser } from '../models/User.js';

export async function getMe(req, res) {
  try { res.json(await getUserById(req.user.id)); }
  catch (e) { res.status(500).json({ error: e.message }); }
}

export async function updateMe(req, res) {
  try {
    const { full_name, phone, address } = req.body;
    await updateUser(req.user.id, { full_name, phone, address });
    res.json({ message: 'Updated' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
