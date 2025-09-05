const express = require('express');
const Document = require('../models/Document');
const { auth, adminAuth } = require('../middleware/auth');
const geminiService = require('../services/geminiService');

const router = express.Router();

// Get all documents
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    // If user is not admin, only show their own documents
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id;
    }
    
    const documents = await Document.find(query)
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });
    
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single document
router.get('/:id', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    // Check if user can access this document
    if (req.user.role !== 'admin' && document.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create document
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    // Generate summary and tags with Gemini
    const summary = await geminiService.generateSummary(content);
    const aiTags = await geminiService.generateTags(content);
    const finalTags = [...new Set([...(tags || []), ...aiTags.filter(tag => tag !== 'api-quota-exceeded')])];
    
    const document = new Document({
      title,
      content,
      tags: finalTags,
      summary,
      createdBy: req.user._id
    });
    
    await document.save();
    await document.populate('createdBy', 'name email');
    
    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update document
router.put('/:id', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    // Check permissions
    if (req.user.role !== 'admin' && document.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { title, content, tags } = req.body;
    
    // Update fields
    document.title = title || document.title;
    document.content = content || document.content;
    document.tags = tags || document.tags;
    
    // Regenerate summary if content changed
    if (content && content !== document.content) {
      document.summary = await geminiService.generateSummary(content);
    }
    
    await document.save();
    await document.populate('createdBy', 'name email');
    
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete document
router.delete('/:id', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    // Check permissions
    if (req.user.role !== 'admin' && document.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Generate summary with Gemini
router.post('/:id/summarize', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    const summary = await geminiService.generateSummary(document.content);
    document.summary = summary;
    await document.save();
    
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Generate tags with Gemini
router.post('/:id/tags', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    const aiTags = await geminiService.generateTags(document.content);
    const finalTags = [...new Set([...document.tags, ...aiTags])];
    document.tags = finalTags;
    await document.save();
    
    res.json({ tags: finalTags });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get document versions
router.get('/:id/versions', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('versions.updatedBy', 'name email');
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    res.json(document.versions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
