import { useEffect, useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import { GameGrid } from './components/GameGrid'
import { AIOverview } from './components/AIOverview'
import type { GamesData } from './types/game'
import gamesData from './data/games.json'

function App() {
  const [data, setData] = useState<GamesData | null>(null)

  useEffect(() => {
    setData(gamesData as GamesData)
  }, [])

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <section className="hero">
          <div className="hero-content">
            <h2>Welcome to GameHub</h2>
            <p>Browse and discover amazing indie games</p>
          </div>
        </section>
        
        {data && <AIOverview games={data.items} />}
        {data && <GameGrid games={data.items} />}
      </main>
      
      <footer className="footer">
        <p>&copy; 2025 GameHub. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
