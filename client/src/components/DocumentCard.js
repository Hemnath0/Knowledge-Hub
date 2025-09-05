import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './DocumentCard.css';

const DocumentCard = ({ document, onDelete }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState([]);

  const canEdit = user.role === 'admin' || document.createdBy._id === user.id;
  const canDelete = user.role === 'admin' || document.createdBy._id === user.id;

  const handleGenerateSummary = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`http://localhost:5000/api/documents/${document._id}/summarize`);
      window.location.reload();
    } catch (error) {
      console.error('Error generating summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTags = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`http://localhost:5000/api/documents/${document._id}/tags`);
      window.location.reload();
    } catch (error) {
      console.error('Error generating tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      await onDelete(document._id);
    }
  };

  const handleShowVersions = async () => {
    if (!showVersions) {
      try {
        const response = await axios.get(`http://localhost:5000/api/documents/${document._id}/versions`);
        setVersions(response.data);
      } catch (error) {
        console.error('Error fetching versions:', error);
      }
    }
    setShowVersions(!showVersions);
  };

  return (
    <div className="document-card">
      <div className="document-header">
        <h3 className="document-title">
          <Link to={`/documents/${document._id}/edit`}>
            {document.title}
          </Link>
        </h3>
        <div className="document-actions">
          {canEdit && (
            <Link to={`/documents/${document._id}/edit`} className="action-btn edit">
              Edit
            </Link>
          )}
          {canDelete && (
            <button onClick={handleDelete} className="action-btn delete">
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="document-content">
        <p className="document-summary">
          {document.summary || 'No summary available'}
        </p>
        
        <div className="document-tags">
          {document.tags.map((tag, index) => (
            <span key={index} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="document-footer">
        <div className="document-meta">
          <span className="author">By {document.createdBy.name}</span>
          <span className="date">
            {new Date(document.updatedAt).toLocaleDateString()}
          </span>
        </div>
        
        <div className="ai-actions">
          <button 
            onClick={handleGenerateSummary} 
            disabled={loading}
            className="ai-btn"
          >
            {loading ? '...' : 'Summarize'}
          </button>
          <button 
            onClick={handleGenerateTags} 
            disabled={loading}
            className="ai-btn"
          >
            {loading ? '...' : 'Generate Tags'}
          </button>
          <button 
            onClick={handleShowVersions}
            className="ai-btn"
          >
            {showVersions ? 'Hide' : 'Show'} Versions
          </button>
        </div>
      </div>

      {showVersions && (
        <div className="versions-section">
          <h4>Document History</h4>
          {versions.length === 0 ? (
            <p>No previous versions</p>
          ) : (
            <div className="versions-list">
              {versions.map((version, index) => (
                <div key={index} className="version-item">
                  <div className="version-header">
                    <strong>Version {versions.length - index}</strong>
                    <span>{new Date(version.updatedAt).toLocaleString()}</span>
                  </div>
                  <p className="version-title">{version.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DocumentCard;
