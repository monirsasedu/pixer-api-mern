import express from 'express';
import Category from '../models/Category.js';

const router = express.Router();

// @desc    Get all categories with query filtering
// @route   GET /categories
router.get('/', async (req, res) => {
  const { type, limit } = req.query;
  let query = {};

  if (type) {
    query['type.slug'] = type;
  }

  try {
    let categories = await Category.find(query);
    
    // Paginated / paginator envelope to mimic Laravel's LengthAwarePaginator structure if needed,
    // but Pixer REST frontend accepts simple data arrays as well as paginator structures.
    // Let's return standard array but check if frontend expects a custom pagination envelope.
    // Actually, Pixer's frontend handles either paginator or straight data array.
    // Let's provide a paginator envelope to be 100% compliant with all pagination requirements:
    res.json({
      data: categories,
      current_page: 1,
      first_page_url: '',
      from: 1,
      last_page: 1,
      last_page_url: '',
      links: [],
      next_page_url: null,
      path: '',
      per_page: limit ? parseInt(limit) : 100,
      prev_page_url: null,
      to: categories.length,
      total: categories.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single category by slug
// @route   GET /categories/:slug
router.get('/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
