import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Load environmental variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// Enable CORS with support for Vercel fronts and localhost
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static upload files (skip local folder creation on Vercel's read-only file system)
const uploadDir = process.env.VERCEL
  ? '/tmp'
  : path.join(__dirname, process.env.UPLOAD_DIR || 'uploads');

if (!process.env.VERCEL && !fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/attachments', express.static(uploadDir));
app.use('/uploads', express.static(uploadDir));

// Import routers
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import typeRoutes from './routes/types.js';
import settingsRoutes from './routes/settings.js';
import orderRoutes from './routes/orders.js';
import uploadRoutes from './routes/uploads.js';

// Register routes matching Pixer frontend endpoints
app.use('/', authRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);
app.use('/types', typeRoutes);
app.use('/settings', settingsRoutes);
app.use('/orders', orderRoutes);
app.use('/attachments', uploadRoutes);

// Base health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Pixer MERN API is fully running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

// Cache DB connection for serverless scaling
let cachedDb = null;
const connectToDatabase = async () => {
  if (cachedDb) return cachedDb;
  console.log('Connecting to MongoDB...');
  cachedDb = await mongoose.connect(process.env.MONGODB_URI);
  console.log('Successfully connected to MongoDB!');
  return cachedDb;
};

// Database connection middleware for Serverless
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

// Export app for Vercel Serverless environment
export default app;

// Establish database connection and launch server locally
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  connectToDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server is running locally on port ${PORT} (http://localhost:${PORT})`);
      });
    })
    .catch((err) => {
      console.error('Local database connection failed:', err.message);
    });
}
