import React from 'react';
import type { Game } from '../types/game';

interface GameCardProps {
  game: Game;
}

export const GameCard: React.FC<GameCardProps> = ({ game }) => {
  return (
    <div className="game-card">
      <div className="game-cover">
        <img src={game.cover} alt={game.title} />
        <div className="game-overlay">
          {game.url && (
            <a href={game.url} target="_blank" rel="noopener noreferrer" className="view-button">
              View Game
            </a>
          )}
        </div>
      </div>
      <div className="game-info">
        <h3 className="game-title">{game.title}</h3>
        <p className="game-author">{game.author}</p>
        {(game.genre || game.artStyle) && (
          <div className="game-tags">
            {game.genre && <span className="tag genre-tag">{game.genre}</span>}
            {game.artStyle && <span className="tag style-tag">{game.artStyle}</span>}
          </div>
        )}
        <div className="game-footer">
          <span className="game-price">
            {game.price ? game.price : 'Free'}
          </span>
        </div>
      </div>
    </div>
  );
};
