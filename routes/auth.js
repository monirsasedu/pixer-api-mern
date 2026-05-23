import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Authenticate user & get token
// @route   POST /token
router.post('/token', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      res.json({
        token: generateToken(user._id),
        permissions: user.permissions,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Register a new user
// @route   POST /register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
      permissions: ['customer'],
    });

    if (user) {
      res.status(201).json({
        token: generateToken(user._id),
        permissions: user.permissions,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get current user profile
// @route   GET /me
router.get('/me', protect, async (req, res) => {
  try {
    const user = req.user;

    // Transform permissions array of strings to array of objects to match frontend types exactly!
    const mappedPermissions = user.permissions.map((p) => ({
      name: p,
    }));

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: mappedPermissions,
      profile: user.profile || { bio: '', contact: '', avatar: null },
      wallet: user.wallet || { available_points: 0 },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Logout user
// @route   POST /logout
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
