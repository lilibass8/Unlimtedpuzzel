import React, { useState, useEffect, useCallback } from 'react'
import './App.css'

const CATEGORIES = {
  fruits: {
    name: 'Fruits',
    icon: '🍎',
    items: ['🍎', '🍌', '🍇', '🍊', '🍓', '🥝', '🍑', '🍉', '🥭', '🍍', '🍒', '🍐', '🥥', '🍋', '🫐'],
    color: '#FF6B6B'
  },
  animals: {
    name: 'Animals',
    icon: '🐶',
    items: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵'],
    color: '#4ECDC4'
  },
  flags: {
    name: 'Flags',
    icon: '🇺🇸',
    items: ['🇺🇸', '🇬🇧', '🇫🇷', '🇩🇪', '🇯🇵', '🇨🇦', '🇦🇺', '🇧🇷', '🇮🇳', '🇰🇷', '🇪🇸', '🇮🇹', '🇷🇺', '🇨🇳', '🇲🇽'],
    color: '#45B7D1'
  },
  vehicles: {
    name: 'Vehicles',
    icon: '🚗',
    items: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️'],
    color: '#FFA07A'
  },
  sports: {
    name: 'Sports',
    icon: '⚽',
    items: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒', '🥊', '🏹', '⛷️', '🏄'],
    color: '#98D8C8'
  },
  music: {
    name: 'Music',
    icon: '🎹',
    items: ['🎹', '🎸', '🎺', '🎻', '🥁', '🎷', '🎤', '🎧', '🪕', '🪘', '🎵', '🎶', '🎼', '🎹', '🎪'],
    color: '#F7DC6F'
  },
  food: {
    name: 'Food',
    icon: '🍕',
    items: ['🍕', '🍔', '🍟', '🌭', '🍿', '🧁', '🍰', '🎂', '🍪', '🍩', '🍫', '🍬', '🍭', '🍮', '🍯'],
    color: '#BB8FCE'
  },
  emojis: {
    name: 'Emojis',
    icon: '😀',
    items: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🥲', '🥹', '😊', '😇', '🙂', '🙃', '😉'],
    color: '#85C1E2'
  }
}

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
  '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#EC7063',
  '#5DADE2', '#58D68D', '#F1948A', '#85C1E9', '#F4D03F'
]

function App() {
  const [gameStarted, setGameStarted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [round, setRound] = useState(1)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [board, setBoard] = useState([])
  const [selected, setSelected] = useState([])
  const [matched, setMatched] = useState(new Set())
  const [gameActive, setGameActive] = useState(true)
  const [celebration, setCelebration] = useState(false)
  const [gridSize, setGridSize] = useState(4)

  // Generate board with pairs
  const generateBoard = useCallback(() => {
    if (!selectedCategory) return []
    
    const size = gridSize * gridSize
    const pairs = size / 2
    const categoryItems = CATEGORIES[selectedCategory].items
    const tiles = []
    
    // Create pairs
    for (let i = 0; i < pairs; i++) {
      const item = categoryItems[i % categoryItems.length]
      const color = COLORS[i % COLORS.length]
      tiles.push({ id: i * 2, item, color, matched: false })
      tiles.push({ id: i * 2 + 1, item, color, matched: false })
    }
    
    // Shuffle
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]]
    }
    
    return tiles
  }, [gridSize, selectedCategory])

  // Initialize board
  useEffect(() => {
    if (gameStarted && selectedCategory) {
      setBoard(generateBoard())
      setMatched(new Set())
      setSelected([])
      setTimeLeft(60)
      setGameActive(true)
      setCelebration(false)
    }
  }, [round, generateBoard, gameStarted, selectedCategory])

  // Timer
  useEffect(() => {
    if (!gameActive || matched.size === board.length / 2) return
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameActive, matched.size, board.length])

  // Check for match
  useEffect(() => {
    if (selected.length === 2) {
      const [first, second] = selected
      if (board[first].item === board[second].item) {
        // Match found!
        setMatched(prev => {
          const newMatched = new Set([...prev, first, second])
          // Check if all matched
          if (newMatched.size === board.length) {
            setTimeout(() => {
              setCelebration(true)
              setGameActive(false)
              setTimeout(() => {
                nextRound()
              }, 2000)
            }, 500)
          }
          return newMatched
        })
        setScore(prev => prev + 10)
        setSelected([])
      } else {
        // No match
        setTimeout(() => {
          setSelected([])
        }, 1000)
      }
    }
  }, [selected, board, matched.size])

  const handleTileClick = (index) => {
    if (!gameActive || selected.includes(index) || matched.has(index) || selected.length === 2) {
      return
    }
    
    setSelected(prev => [...prev, index])
  }

  const nextRound = () => {
    setRound(prev => prev + 1)
    setGridSize(prev => Math.min(prev + (prev % 2 === 0 ? 0 : 1), 6))
    setScore(prev => prev + timeLeft * 2)
    setCelebration(false)
  }

  const resetGame = () => {
    setGameStarted(false)
    setSelectedCategory(null)
    setRound(1)
    setScore(0)
    setGridSize(4)
    setGameActive(true)
  }

  const startGame = (category) => {
    setSelectedCategory(category)
    setGameStarted(true)
    setRound(1)
    setScore(0)
    setGridSize(4)
  }

  const renderItem = (item, color) => {
    const style = { 
      backgroundColor: color,
      fontSize: '3rem'
    }
    return <div className="tile-item" style={style}>{item}</div>
  }

  // Start Screen
  if (!gameStarted) {
    return (
      <div className="start-screen">
        <div className="start-container">
          <h1 className="start-title">✨ Unlimited Puzzle Game ✨</h1>
          <p className="start-subtitle">Choose a category to begin!</p>
          
          <div className="categories-grid">
            {Object.entries(CATEGORIES).map(([key, category]) => (
              <button
                key={key}
                className="category-card"
                onClick={() => startGame(key)}
                style={{ 
                  background: `linear-gradient(135deg, ${category.color} 0%, ${category.color}dd 100%)`,
                  '--category-color': category.color
                }}
              >
                <div className="category-icon">{category.icon}</div>
                <div className="category-name">{category.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="game-container">
      <div className="header">
        <h1 className="title">
          {CATEGORIES[selectedCategory]?.icon} {CATEGORIES[selectedCategory]?.name} Puzzle
        </h1>
        <div className="stats">
          <div className="stat-item">
            <span className="stat-label">Round</span>
            <span className="stat-value">{round}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Score</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Time</span>
            <span className="stat-value">{timeLeft}</span>
          </div>
        </div>
      </div>

      <div 
        className="game-board" 
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {board.map((tile, index) => {
          const isSelected = selected.includes(index)
          const isMatched = matched.has(index)
          const isFlipped = isSelected || isMatched
          
          return (
            <div
              key={index}
              className={`tile ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => handleTileClick(index)}
            >
              <div className="tile-front">
                <div className="pattern-placeholder">?</div>
              </div>
              <div className="tile-back">
                {renderItem(tile.item, tile.color)}
              </div>
            </div>
          )
        })}
      </div>

      <div className="controls">
        <button className="btn btn-primary" onClick={resetGame}>
          Back to Menu
        </button>
        {!gameActive && matched.size !== board.length / 2 && (
          <button className="btn btn-secondary" onClick={nextRound}>
            Next Round
          </button>
        )}
      </div>

      {celebration && (
        <div className="celebration">
          <div className="celebration-text">🎉 Round Complete! 🎉</div>
          <div className="celebration-text">Moving to next round...</div>
        </div>
      )}

      {!gameActive && timeLeft === 0 && matched.size !== board.length / 2 && (
        <div className="game-over">
          <div className="game-over-text">⏰ Time's Up!</div>
          <button className="btn btn-primary" onClick={nextRound}>
            Continue to Next Round
          </button>
        </div>
      )}
    </div>
  )
}

export default App
