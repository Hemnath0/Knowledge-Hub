import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SearchPage.css';

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [semanticResults, setSemanticResults] = useState('');
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState('');
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [qaLoading, setQaLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('text');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/search/tags');
      setAvailableTags(response.data);
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  const handleTextSearch = async () => {
    if (!searchQuery.trim() && !selectedTag) return;

    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery);
      if (selectedTag) params.append('tag', selectedTag);

      const response = await axios.get(`http://localhost:5000/api/search/text?${params}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSemanticSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/search/semantic', {
        query: searchQuery
      });
      setSemanticResults(response.data.results);
      setSearchResults(response.data.documents);
    } catch (error) {
      console.error('Error in semantic search:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQASearch = async () => {
    if (!qaQuestion.trim()) return;

    setQaLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/search/qa', {
        question: qaQuestion
      });
      setQaAnswer(response.data.answer);
    } catch (error) {
      console.error('Error in Q&A:', error);
    } finally {
      setQaLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (activeTab === 'text') {
        handleTextSearch();
      } else if (activeTab === 'semantic') {
        handleSemanticSearch();
      } else if (activeTab === 'qa') {
        handleQASearch();
      }
    }
  };

  return (
    <div className="search-page">
      <div className="search-container">
        <h1>Search & AI Assistant</h1>
        
        <div className="search-tabs">
          <button
            className={`tab ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => setActiveTab('text')}
          >
            Text Search
          </button>
          <button
            className={`tab ${activeTab === 'semantic' ? 'active' : ''}`}
            onClick={() => setActiveTab('semantic')}
          >
            AI Semantic Search
          </button>
          <button
            className={`tab ${activeTab === 'qa' ? 'active' : ''}`}
            onClick={() => setActiveTab('qa')}
          >
            Team Q&A
          </button>
        </div>

        {activeTab === 'text' && (
          <div className="search-section">
            <div className="search-inputs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search documents..."
                className="search-input"
              />
              
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="tag-filter"
              >
                <option value="">All Tags</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
              
              <button
                onClick={handleTextSearch}
                disabled={loading}
                className="search-btn"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'semantic' && (
          <div className="search-section">
            <div className="search-inputs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask AI to find relevant documents..."
                className="search-input"
              />
              <button
                onClick={handleSemanticSearch}
                disabled={loading}
                className="search-btn"
              >
                {loading ? 'Searching...' : 'AI Search'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'qa' && (
          <div className="search-section">
            <div className="search-inputs">
              <input
                type="text"
                value={qaQuestion}
                onChange={(e) => setQaQuestion(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your documents..."
                className="search-input"
              />
              <button
                onClick={handleQASearch}
                disabled={qaLoading}
                className="search-btn"
              >
                {qaLoading ? 'Thinking...' : 'Ask AI'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'semantic' && semanticResults && (
          <div className="semantic-results">
            <h3>AI Analysis</h3>
            <div className="ai-response">
              {semanticResults}
            </div>
          </div>
        )}

        {activeTab === 'qa' && qaAnswer && (
          <div className="qa-results">
            <h3>AI Answer</h3>
            <div className="ai-response">
              {qaAnswer}
            </div>
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="search-results">
            <h3>Documents ({searchResults.length})</h3>
            <div className="results-grid">
              {searchResults.map(doc => (
                <div key={doc._id} className="result-card">
                  <h4 className="result-title">{doc.title}</h4>
                  <p className="result-summary">{doc.summary}</p>
                  <div className="result-tags">
                    {doc.tags.map((tag, index) => (
                      <span key={index} className="tag">{tag}</span>
                    ))}
                  </div>
                  <div className="result-meta">
                    <span>By {doc.createdBy.name}</span>
                    <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {searchResults.length === 0 && !loading && (searchQuery || selectedTag) && (
          <div className="no-results">
            <p>No documents found matching your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
