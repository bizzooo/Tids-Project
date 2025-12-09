import React, { useState } from 'react';
import type { Game } from '../types/game';
import { GameCard } from './GameCard';

interface GameGridProps {
  games: Game[];
}

export const GameGrid: React.FC<GameGridProps> = ({ games }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGames = games.filter(game =>
    game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    game.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="games-section">
      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search games by title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="games-grid">
        {filteredGames.map((game, index) => (
          <GameCard key={`${game.title}-${index}`} game={game} />
        ))}
      </div>
      {filteredGames.length === 0 && (
        <div className="no-results">
          <p>No games found matching "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};
