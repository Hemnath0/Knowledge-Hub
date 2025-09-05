import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DocumentForm.css';

const DocumentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: [],
    summary: ''
  });
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchDocument();
    }
  }, [id, isEdit]);

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/documents/${id}`);
      const doc = response.data;
      setFormData({
        title: doc.title,
        content: doc.content,
        tags: doc.tags || []
      });
    } catch (error) {
      setError('Failed to fetch document');
      console.error('Error fetching document:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await axios.put(`http://localhost:5000/api/documents/${id}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/documents', formData);
      }
      navigate('/');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save document');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!formData.content.trim()) {
      setError('Please add content before generating summary');
      return;
    }

    setAiLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/ai/summarize', {
        content: formData.content
      });
      setFormData({
        ...formData,
        summary: response.data.summary
      });
      setError('');
    } catch (error) {
      setError('Failed to generate summary');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateTags = async () => {
    if (!formData.content.trim()) {
      setError('Please add content before generating tags');
      return;
    }

    setAiLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/ai/tags', {
        content: formData.content
      });
      setFormData({
        ...formData,
        tags: [...new Set([...formData.tags, ...response.data.tags])]
      });
      setError('');
    } catch (error) {
      setError('Failed to generate tags');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="document-form-container">
      <div className="document-form">
        <h1>{isEdit ? 'Edit Document' : 'Create New Document'}</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter document title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows="15"
              placeholder="Enter document content..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="summary">Summary</label>
            <textarea
              id="summary"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              rows="4"
              placeholder="Document summary will appear here..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags</label>
            <div className="tags-input">
              <input
                type="text"
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a tag and press Enter"
              />
              <button type="button" onClick={handleAddTag} className="add-tag-btn">
                Add
              </button>
            </div>
            
            {formData.tags.length > 0 && (
              <div className="tags-list">
                {formData.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="remove-tag"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="ai-actions">
            <button
              type="button"
              onClick={handleGenerateSummary}
              disabled={aiLoading || !formData.content.trim()}
              className="ai-btn"
            >
              {aiLoading ? 'Generating...' : 'Generate Summary with AI'}
            </button>
            
            <button
              type="button"
              onClick={handleGenerateTags}
              disabled={aiLoading || !formData.content.trim()}
              className="ai-btn"
            >
              {aiLoading ? 'Generating...' : 'Generate Tags with AI'}
            </button>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
            >
              {loading ? 'Saving...' : (isEdit ? 'Update Document' : 'Create Document')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DocumentForm;


