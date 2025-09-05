import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DocumentCard from './DocumentCard';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDocuments();
      fetchActivity();
    }
  }, [isAuthenticated, user]);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/documents');
      setDocuments(response.data);
      setError(''); 
    } catch (error) {
      console.error('Error fetching documents:', error);
      if (error.response?.status === 401) {
        setError('Authentication required. Please login again.');
      } else if (error.response?.status === 403) {
        setError('Access denied. You do not have permission to view documents.');
      } else {
        setError('Failed to fetch documents. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchActivity = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/search/activity');
      setActivity(response.data);
    } catch (error) {
      console.error('Error fetching activity:', error);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    try {
      await axios.delete(`http://localhost:5000/api/documents/${documentId}`);
      setDocuments(documents.filter(doc => doc._id !== documentId));
    } catch (error) {
      setError('Failed to delete document');
      console.error('Error deleting document:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading documents...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Knowledge Hub Dashboard</h1>
        <Link to="/documents/new" className="new-doc-btn">
          Create New Document
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-content">
        <div className="documents-section">
          <h2>Recent Documents</h2>
          {documents.length === 0 ? (
            <div className="empty-state">
              <p>No documents yet. Create your first document!</p>
              <Link to="/documents/new" className="cta-btn">
                Create Document
              </Link>
            </div>
          ) : (
            <div className="documents-grid">
              {documents.map(doc => (
                <DocumentCard
                  key={doc._id}
                  document={doc}
                  onDelete={handleDeleteDocument}
                />
              ))}
            </div>
          )}
        </div>

        <div className="sidebar">
          <div className="activity-section">
            <h3>Team Activity</h3>
            {activity.length === 0 ? (
              <p className="no-activity">No recent activity</p>
            ) : (
              <div className="activity-list">
                {activity.map(item => (
                  <div key={item.id} className="activity-item">
                    <div className="activity-content">
                      <strong>{item.title}</strong>
                      <p>Updated by {item.updatedBy.name}</p>
                      <small>{new Date(item.updatedAt).toLocaleDateString()}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
