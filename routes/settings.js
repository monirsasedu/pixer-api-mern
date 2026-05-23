import express from 'express';
import Settings from '../models/Settings.js';

const router = express.Router();

// @desc    Get site settings
// @route   GET /settings
router.get('/', async (req, res) => {
  try {
    let settings = await Settings.findOne({ language: req.query.language || 'en' });
    if (!settings) {
      settings = await Settings.findOne({ language: 'en' });
    }
    
    if (!settings) {
      return res.status(404).json({ message: 'Settings not found' });
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create or update site settings
// @route   POST /settings
router.post('/', async (req, res) => {
  const { options, language } = req.body;
  const lang = language || 'en';

  try {
    let settings = await Settings.findOne({ language: lang });

    if (settings) {
      settings.options = { ...settings.options, ...options };
      await settings.save();
    } else {
      settings = await Settings.create({
        language: lang,
        options
      });
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
