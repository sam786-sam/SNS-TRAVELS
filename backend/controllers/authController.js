import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { createUser, findUserByEmail, getUserById } from '../models/User.js';

function sign(user) {
  return jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
}
export async function register(req, res) {
  try {
    const { full_name, email, phone, password } = req.body;
    if (!full_name || !email || !phone || !password) return res.status(400).json({ error: 'Missing fields' });
    const existing = await findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const id = await createUser({ full_name, email, phone, password });
    res.json({ user_id: id, message: 'Registered' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = sign(user);
    res.json({ token, user: { id: user.user_id, full_name: user.full_name, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
export async function me(req, res) {
  try {
    const user = await getUserById(req.user.id);
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
}