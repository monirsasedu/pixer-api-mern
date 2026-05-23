import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || 'uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// @desc    Upload file attachments
// @route   POST /attachments
router.post('/', upload.single('attachment'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const appUrl = process.env.APP_URL || 'http://localhost:8000';
  const fileUrl = `${appUrl}/attachments/${req.file.filename}`;

  // Return standard Pixer attachment object structure
  res.json({
    id: req.file.filename,
    original: fileUrl,
    thumbnail: fileUrl,
  });
});

export default router;
