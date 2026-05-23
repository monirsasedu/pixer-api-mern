import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// @desc    Get all products with pagination and filtering
// @route   GET /products
router.get('/', async (req, res) => {
  const { type, categories, search, limit = 15, page = 1 } = req.query;
  const parsedLimit = parseInt(limit);
  const parsedPage = parseInt(page);
  const skip = (parsedPage - 1) * parsedLimit;

  let query = {};

  // Filter by layout type slug
  if (type) {
    query['type.slug'] = type;
  }

  // Filter by category slugs
  if (categories) {
    const categorySlugs = categories.split(',');
    query['categories.slug'] = { $in: categorySlugs };
  }

  // Search by name (Regex)
  if (search) {
    const searchTerms = search.split(';');
    searchTerms.forEach((term) => {
      const parts = term.split(':');
      if (parts[0] === 'name' && parts[1]) {
        query['name'] = { $regex: parts[1], $options: 'i' };
      }
    });
  }

  try {
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .skip(skip)
      .limit(parsedLimit)
      .sort({ createdAt: -1 });

    res.json({
      data: products,
      current_page: parsedPage,
      first_page_url: '',
      from: skip + 1,
      last_page: Math.ceil(total / parsedLimit),
      last_page_url: '',
      links: [],
      next_page_url: parsedPage * parsedLimit < total ? `?page=${parsedPage + 1}` : null,
      path: '',
      per_page: parsedLimit,
      prev_page_url: parsedPage > 1 ? `?page=${parsedPage - 1}` : null,
      to: skip + products.length,
      total: total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get popular products
// @route   GET /products/popular-products
router.get('/popular-products', async (req, res) => {
  const { type_slug, limit = 10 } = req.query;
  let query = {};

  if (type_slug) {
    query['type.slug'] = type_slug;
  }

  try {
    const products = await Product.find(query)
      .limit(parseInt(limit))
      .sort({ total_downloads: -1, ratings: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get product by slug
// @route   GET /products/:slug
router.get('/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
