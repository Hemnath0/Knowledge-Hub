const express = require('express');
const { auth } = require('../middleware/auth');
const geminiService = require('../services/geminiService');

const router = express.Router();

// Generate summary for content
router.post('/summarize', auth, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }
    
    const summary = await geminiService.generateSummary(content);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Generate tags for content
router.post('/tags', auth, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }
    
    const tags = await geminiService.generateTags(content);
    res.json({ tags });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
