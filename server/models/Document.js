const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  summary: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  versions: [{
    title: String,
    content: String,
    tags: [String],
    summary: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Create version before updating
documentSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    const version = {
      title: this.title,
      content: this.content,
      tags: this.tags,
      summary: this.summary,
      updatedBy: this.createdBy,
      updatedAt: new Date()
    };
    this.versions.push(version);
  }
  next();
});

module.exports = mongoose.model('Document', documentSchema);
