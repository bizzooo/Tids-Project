import React, { useState } from 'react';
import type { Game } from '../types/game';
import { LLMService } from '../services/llmService';
import type { GameQuestionResponse } from '../services/llmService';

interface AIOverviewProps {
  games: Game[];
}

export const AIOverview: React.FC<AIOverviewProps> = ({ games }) => {
  const [response, setResponse] = useState<GameQuestionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [selectedGameTitle, setSelectedGameTitle] = useState('');
  const [question, setQuestion] = useState('');

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGameTitle || !question.trim()) {
      setError('Please select a game and enter a question.');
      return;
    }

    const selectedGame = games.find(g => g.title === selectedGameTitle);
    if (!selectedGame) {
      setError('Selected game not found.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const llmService = new LLMService(import.meta.env.VITE_GROQ_API_KEY || '');
      
      const result = await llmService.askAboutGame({
        game: selectedGame,
        question: question
      });

      setResponse(result);
    } catch (err) {
      setError('Unable to get response. Showing analysis based on available data.');
      console.error(err);
      
      // Still try to show mock data even on error
      const llmService = new LLMService('');
      const mockResult = await llmService.askAboutGame({
        game: selectedGame,
        question: question
      });
      setResponse(mockResult);
    } finally {
      setLoading(false);
    }
  };

  const selectedGame = games.find(g => g.title === selectedGameTitle);

  return (
    <div className="ai-overview-container">
      <div className="ai-overview-header">
        <h2>🤖 Ask AI About Games</h2>
        <p>Select a game and ask any question about it</p>
      </div>

      <form onSubmit={handleAskQuestion} className="ai-form">
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="gameSelect">Select a Game</label>
            <select
              id="gameSelect"
              value={selectedGameTitle}
              onChange={(e) => {
                setSelectedGameTitle(e.target.value);
                setResponse(null);
                setError(null);
              }}
              className="form-select"
              required
            >
              <option value="">Choose a game...</option>
              {games.map(game => (
                <option key={game.title} value={game.title}>
                  {game.title} - {game.author}
                </option>
              ))}
            </select>
          </div>

          {selectedGame && (
            <div className="game-preview">
              <img src={selectedGame.cover} alt={selectedGame.title} />
              <div className="game-preview-info">
                <h3>{selectedGame.title}</h3>
                <p className="author">by {selectedGame.author}</p>
                <div className="game-tags">
                  {selectedGame.genre && <span className="tag genre-tag">{selectedGame.genre}</span>}
                  {selectedGame.artStyle && <span className="tag style-tag">{selectedGame.artStyle}</span>}
                  <span className="tag price-tag">{selectedGame.price || 'Free'}</span>
                </div>
              </div>
            </div>
          )}

          <div className="form-group full-width">
            <label htmlFor="question">Your Question</label>
            <input
              type="text"
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Is this game scary? What's the gameplay like? Is it good for beginners?"
              className="form-input"
              required
            />
          </div>

          <div className="question-suggestions">
            <p>Try asking:</p>
            <div className="suggestion-chips">
              <button type="button" onClick={() => setQuestion("What's the gameplay like?")} className="chip">
                What's the gameplay like?
              </button>
              <button type="button" onClick={() => setQuestion("Is this game good for beginners?")} className="chip">
                Good for beginners?
              </button>
              <button type="button" onClick={() => setQuestion("How long does it take to complete?")} className="chip">
                How long to complete?
              </button>
              <button type="button" onClick={() => setQuestion("What makes this game unique?")} className="chip">
                What makes it unique?
              </button>
              <button type="button" onClick={() => setQuestion("Is it worth the price?")} className="chip">
                Worth the price?
              </button>
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading || !selectedGameTitle} className="generate-btn">
          {loading ? 'Asking AI...' : 'Ask AI'}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      {response && selectedGame && (
        <div className="overview-results">
          <div className="response-header">
            <h3>💬 AI Response about "{selectedGame.title}"</h3>
          </div>

          <div className="answer-section">
            <h4>Answer</h4>
            <p className="answer-text">{response.answer}</p>
          </div>

          <div className="key-points-section">
            <h4>🎯 Key Points</h4>
            <ul className="key-points-list">
              {response.keyPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>

          <div className="related-info-section">
            <h4>💡 Additional Information</h4>
            <ul className="related-info-list">
              {response.relatedInfo.map((info, index) => (
                <li key={index}>{info}</li>
              ))}
            </ul>
          </div>

          {selectedGame.url && (
            <div className="game-link-section">
              <a href={selectedGame.url} target="_blank" rel="noopener noreferrer" className="game-link-btn">
                Visit Game Page →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
