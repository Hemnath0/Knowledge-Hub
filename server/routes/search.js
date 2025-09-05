const express = require('express');
const Document = require('../models/Document');
const { auth } = require('../middleware/auth');
const geminiService = require('../services/geminiService');

const router = express.Router();

// Text search
router.get('/text', auth, async (req, res) => {
  try {
    const { q, tag } = req.query;
    
    let query = {};
    
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } },
        { summary: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (tag) {
      query.tags = { $in: [tag] };
    }
    
    const documents = await Document.find(query)
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });
    
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Semantic search
router.post('/semantic', auth, async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }
    
    // Get all documents for semantic search
    const documents = await Document.find()
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });
    
    // Use Gemini for semantic search
    const semanticResults = await geminiService.semanticSearch(query, documents);
    
    res.json({
      query,
      results: semanticResults,
      documents: documents
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Q&A
router.post('/qa', auth, async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }
    
    // Get all documents for context
    const documents = await Document.find()
      .populate('createdBy', 'name email');
    
    // Use Gemini to answer the question
    const answer = await geminiService.answerQuestion(question, documents);
    
    res.json({
      question,
      answer,
      documentsUsed: documents.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all unique tags
router.get('/tags', auth, async (req, res) => {
  try {
    const documents = await Document.find({}, 'tags');
    const allTags = documents.flatMap(doc => doc.tags);
    const uniqueTags = [...new Set(allTags)].sort();
    
    res.json(uniqueTags);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get team activity (last 5 edited documents)
router.get('/activity', auth, async (req, res) => {
  try {
    const documents = await Document.find()
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 })
      .limit(5);
    
    const activity = documents.map(doc => ({
      id: doc._id,
      title: doc.title,
      updatedAt: doc.updatedAt,
      updatedBy: doc.createdBy
    }));
    
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
