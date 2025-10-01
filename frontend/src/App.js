import React, { useState } from "react";
import axios from "axios";
import "./App.css";

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 5000,
});

function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      if (!originalUrl) {
        throw new Error("Please enter a URL");
      }
      
      const res = await api.post("/shorten", { originalUrl });
      setShortUrl(res.data.shortUrl);
      setError("");
    } catch (err) {
      console.error("Error:", err);
      setShortUrl("");
      if (err.response) {
        // Backend returned an error
        setError(err.response.data.error || "An error occurred while shortening the URL");
      } else if (err.request) {
        // No response received
        setError("⚠️ Backend not reachable. Please ensure the server is running.");
      } else {
        // Other errors
        setError(err.message || "An error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">🔗 URL Shortener</h1>
      <p className="subtitle">Shrink your long links into clean, shareable URLs</p>
      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your long URL..."
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          className={`input ${error ? 'error' : ''}`}
          disabled={loading}
        />
        <button 
          type="submit" 
          className={`button ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>
      
      {error && (
        <div className="result error">
          <p>❌ Error: {error}</p>
        </div>
      )}
      
      {shortUrl && !error && (
        <div className="result success">
          <p>✅ Your Short Link:</p>
          <a href={shortUrl} target="_blank" rel="noopener noreferrer">
            {shortUrl}
          </a>
          <button 
            className="button copy-button"
            onClick={() => {
              navigator.clipboard.writeText(shortUrl);
              alert('URL copied to clipboard!');
            }}
          >
            📋 Copy URL
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
