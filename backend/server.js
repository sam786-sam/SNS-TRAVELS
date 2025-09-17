import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { createUser, findUserByEmail } from './models/User.js';

dotenv.config();
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/user', userRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));
app.get('*', (req, res) => { res.sendFile(path.resolve(frontendPath, 'index.html')); });

(async () => {
    const adminEmail = 'admin@snstravels.com', adminPassword = 'admin123';
    try {
        const existingAdmin = await findUserByEmail(adminEmail);
        if (!existingAdmin) {
            await createUser({ full_name: 'Admin User', email: adminEmail, phone: '0000000000', password: adminPassword, role: 'admin' });
            console.log('>>> Default admin user created successfully!');
        } else { console.log('>>> Default admin user already exists.'); }
    } catch (error) { console.error('>>> Error seeding admin:', error); }
})();

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`>>> Server is RUNNING at: http://localhost:${port}`);
});