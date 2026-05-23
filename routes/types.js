import express from 'express';
import Type from '../models/Type.js';

const router = express.Router();

// @desc    Get all layout types
// @route   GET /types
router.get('/', async (req, res) => {
  try {
    const types = await Type.find({});
    res.json(types);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get type by slug
// @route   GET /types/:slug
router.get('/:slug', async (req, res) => {
  try {
    const type = await Type.findOne({ slug: req.params.slug });
    if (!type) {
      return res.status(404).json({ message: 'Store layout type not found' });
    }
    res.json(type);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
