import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>GameHub</h1>
          <p className="tagline">Discover Indie Games</p>
        </div>
        <nav className="nav">
          <ul>
            <li><a href="#games">Games</a></li>
            <li><a href="#browse">Browse</a></li>
            <li><a href="#upload">Upload</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};
