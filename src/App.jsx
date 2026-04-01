import { useState } from 'react';
import './App.css';

// ── API Configuration ──────────────────────────────────────────────
const API_TOKEN = import.meta.env.VITE_HF_API_TOKEN;
const API_URL =
  "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0";

function App() {
  // ── State variables ──────────────────────────────────────────────
  const [prompt, setPrompt] = useState('');       // User's text prompt
  const [image, setImage] = useState(null);       // Generated image URL
  const [loading, setLoading] = useState(false);  // Loading indicator
  const [error, setError] = useState('');          // Error message

  // ── Generate image handler ───────────────────────────────────────
  const generateImage = async () => {
    // Guard: do nothing if prompt is empty
    if (!prompt.trim()) return;

    // Reset previous state
    setLoading(true);
    setError('');
    setImage(null);

    try {
      // POST request to Hugging Face Inference API
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: prompt }),
      });

      // Handle non-OK responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.error || `API request failed with status ${response.status}`
        );
      }

      // Convert response to blob → object URL for display
      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      setImage(imageUrl);
    } catch (err) {
      // Display error message to user
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Handle Enter key to submit ──────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !loading && prompt.trim()) {
      generateImage();
    }
  };

  return (
    <div className="app-container">
      {/* ── Ambient background blobs ────────────────────────────── */}
      <div className="bg-blob blob-1" aria-hidden="true" />
      <div className="bg-blob blob-2" aria-hidden="true" />

      {/* ── Main card ───────────────────────────────────────────── */}
      <div className="card">
        {/* Heading */}
        <div className="header">
          <span className="icon" aria-hidden="true">✨</span>
          <h1>AI Text to Image Generator</h1>
          <p className="subtitle">
            Describe anything you can imagine and watch it come to life
          </p>
        </div>

        {/* ── Input section ───────────────────────────────────── */}
        <div className="input-group">
          <input
            id="prompt-input"
            type="text"
            placeholder="A futuristic city at sunset with flying cars..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            autoComplete="off"
          />
          <button
            id="generate-btn"
            onClick={generateImage}
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Generating…
              </>
            ) : (
              <>
                <span className="btn-icon" aria-hidden="true">🎨</span>
                Generate Image
              </>
            )}
          </button>
        </div>

        {/* ── Error message ───────────────────────────────────── */}
        {error && (
          <div className="error-message" role="alert">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {/* ── Loading shimmer ─────────────────────────────────── */}
        {loading && (
          <div className="loading-section">
            <div className="shimmer-box" />
            <p className="loading-text">
              Creating your masterpiece<span className="dots" />
            </p>
          </div>
        )}

        {/* ── Generated image display ─────────────────────────── */}
        {image && (
          <div className="image-section">
            <div className="image-wrapper">
              <img src={image} alt={prompt} />
            </div>
            <p className="image-caption">"{prompt}"</p>
          </div>
        )}
      </div>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <p className="footer">
        Powered by <strong>Stable Diffusion XL</strong> via Hugging Face
      </p>
    </div>
  );
}

export default App;
