// backend/config/multerConfig.js

import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
// Import our validation function
import { onlyImages } from '../middleware/uploadValidation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function ensure(dir) { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); }

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || 'uploads';
    const dest = path.join(__dirname, '..', folder);
    ensure(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-').slice(0, 60);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

// THE FIX: Add the 'fileFilter' option to the Multer configuration.
// This tells Multer to run our 'onlyImages' function for every uploaded file.
export const upload = multer({ 
  storage,
  fileFilter: onlyImages, // This line applies the validation rule
  limits: { fileSize: 10 * 1024 * 1024 } // Optional: Add a 10MB file size limit
});