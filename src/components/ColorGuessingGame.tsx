
import React, { useState, useEffect } from 'react';
// import './ColorGuessingGame.css'; // no need for external css App.css will handel it 

type ColorFormat = 'RGB' | 'HEX';
type GameMode = 'EASY' | 'MEDIUM' | 'HARD';

const ColorGuessingGame: React.FC = () => {

  const [targetColor, setTargetColor] = useState<string>('');
  const [colorOptions, setColorOptions] = useState<string[]>([]);
  const [message, setMessage] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [colorFormat, setColorFormat] = useState<ColorFormat>('RGB');
  const [gameMode, setGameMode] = useState<GameMode>('MEDIUM');
  const [remainingOptions, setRemainingOptions] = useState<number>(0);
  

  useEffect(() => {
    initializeGame();
  }, [gameMode, colorFormat]);

  const generateRandomColor = (): string => {
    if (colorFormat === 'RGB') {
      const r = Math.floor(Math.random() * 256);
      const g = Math.floor(Math.random() * 256);
      const b = Math.floor(Math.random() * 256);
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const letters = '0123456789ABCDEF';
      let color = '#';
      for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
      }
      return color;
    }
  };

  const generateColorOptions = (correctColor: string): string[] => {
    const options: string[] = [correctColor];
    const numberOfOptions = gameMode === 'EASY' ? 3 : gameMode === 'MEDIUM' ? 6 : 9;
    
    for (let i = 1; i < numberOfOptions; i++) {
      if (colorFormat === 'RGB') {
        const match = correctColor.match(/rgb\((\d+), (\d+), (\d+)\)/);
        if (match) {
          let r = parseInt(match[1]);
          let g = parseInt(match[2]);
          let b = parseInt(match[3]);
          
          r = Math.max(0, Math.min(255, r + Math.floor(Math.random() * 60 - 30)));
          g = Math.max(0, Math.min(255, g + Math.floor(Math.random() * 60 - 30)));
          b = Math.max(0, Math.min(255, b + Math.floor(Math.random() * 60 - 30)));
          
          options.push(`rgb(${r}, ${g}, ${b})`);
        }
      } else {
        const hex = correctColor.slice(1);
        let newHex = '#';
        
        for (let j = 0; j < 6; j += 2) {
          const hexVal = parseInt(hex.substr(j, 2), 16);
          const variation = Math.floor(Math.random() * 40 - 20);
          const newVal = Math.max(0, Math.min(255, hexVal + variation));
          newHex += newVal.toString(16).padStart(2, '0');
        }
        
        options.push(newHex);
      }
    }
    
    return options.sort(() => Math.random() - 0.5);
  };

  const initializeGame = () => {
    const correctColor = generateRandomColor();
    const options = generateColorOptions(correctColor);
    setTargetColor(correctColor);
    setColorOptions(options);
    setMessage(`Guess the ${colorFormat} color!`);
    setGameOver(false);
    setRemainingOptions(options.length);
  };

  const handleColorSelect = (selectedColor: string) => {
    if (gameOver) return;
    
    setAttempts(prev => prev + 1);
    
    if (selectedColor === targetColor) {
      setMessage(' Correct! Well done!');
      setScore(prev => prev + (remainingOptions * 10));
      setGameOver(true);
      setColorOptions(Array(colorOptions.length).fill(targetColor));
    } else {

      setMessage(' Try Again!');
      setTimeout(() => {
        setColorOptions(prev => prev.filter(color => color !== selectedColor));
        setRemainingOptions(prev => prev - 1);
      }, 300);
      
      if (remainingOptions <= 2) {
        setMessage(` Hint: It's getting easier! Only ${remainingOptions - 1} left!`);
      }
    }
  };

  const formatColorForDisplay = (color: string): string => {
    if (colorFormat === 'HEX' && color.startsWith('rgb')) {
      const match = color.match(/rgb\((\d+), (\d+), (\d+)\)/);
      if (match) {
        const r = parseInt(match[1]).toString(16).padStart(2, '0');
        const g = parseInt(match[2]).toString(16).padStart(2, '0');
        const b = parseInt(match[3]).toString(16).padStart(2, '0');
        return `#${r}${g}${b}`.toUpperCase();
      }
    }
    return color.toUpperCase();
  };

  const getContrastColor = (color: string): string => {
    if (color.startsWith('rgb')) {
      const match = color.match(/rgb\((\d+), (\d+), (\d+)\)/);
      if (match) {
        const r = parseInt(match[1]);
        const g = parseInt(match[2]);
        const b = parseInt(match[3]);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness > 128 ? '#000000' : '#ffffff';
      }
    } else if (color.startsWith('#')) {
      const hex = color.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? '#000000' : '#ffffff';
    }
    return '#000000';
  };

  return (
    <div className="color-game-container">
      <header className="game-header">
        <h1>🎨 Color Guessing Game</h1>
        <p className="game-subtitle">Test your color perception skills!</p>
      </header>

      <div className="game-controls">
        <div className="control-group">
          <label>Color Format:</label>
          <div className="button-group">
            <button
              className={`format-btn ${colorFormat === 'RGB' ? 'active' : ''}`}
              onClick={() => setColorFormat('RGB')}
            >
              RGB
            </button>
            <button
              className={`format-btn ${colorFormat === 'HEX' ? 'active' : ''}`}
              onClick={() => setColorFormat('HEX')}
            >
              HEX
            </button>
          </div>
        </div>

        <div className="control-group">
          <label>Difficulty:</label>
          <div className="button-group">
            <button
              className={`difficulty-btn ${gameMode === 'EASY' ? 'active' : ''}`}
              onClick={() => setGameMode('EASY')}
            >
              Easy (3)
            </button>
            <button
              className={`difficulty-btn ${gameMode === 'MEDIUM' ? 'active' : ''}`}
              onClick={() => setGameMode('MEDIUM')}
            >
              Medium (6)
            </button>
            <button
              className={`difficulty-btn ${gameMode === 'HARD' ? 'active' : ''}`}
              onClick={() => setGameMode('HARD')}
            >
              Hard (9)
            </button>
          </div>
        </div>
      </div>

      <div className="game-info">
        <div className="stats">
          <div className="stat">
            <span className="stat-label">Score:</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Attempts:</span>
            <span className="stat-value">{attempts}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Remaining:</span>
            <span className="stat-value">{remainingOptions}</span>
          </div>
        </div>
      </div>

      <div className="target-color-section">
        <h2 className="target-label">Find this color:</h2>
        <div className="target-color-display" style={{ backgroundColor: targetColor }}>
          <span className="target-color-text" style={{ color: getContrastColor(targetColor) }}>
            {formatColorForDisplay(targetColor)}
          </span>
        </div>
      </div>

      <div className="message-container">
        <div className={`message ${message.includes('Correct') ? 'success' : message.includes('Try') ? 'error' : 'info'}`}>
          {message}
        </div>
      </div>

      <div className="color-options-grid">
        {colorOptions.map((color, index) => (
          <button
            key={`${color}-${index}`}
            className={`color-option ${gameOver ? 'game-over' : ''}`}
            style={{
              backgroundColor: color,
              color: getContrastColor(color),
              animationDelay: `${index * 0.1}s`
            }}
            onClick={() => handleColorSelect(color)}
            disabled={gameOver}
            aria-label={`Color option ${index + 1}`}
          >
            <span className="color-text">
              {colorFormat === 'RGB' ? 'RGB' : 'HEX'}
            </span>
          </button>
        ))}
      </div>

      <div className="action-buttons">
        <button
          className="new-game-btn"
          onClick={initializeGame}
        >
          🎮 New Colors
        </button>
        <button
          className="reset-btn"
          onClick={() => {
            setScore(0);
            setAttempts(0);
            initializeGame();
          }}
        >
           Reset Game
        </button>
      </div>

      <div className="game-instructions">
        <h3>How to Play: </h3>
        <ul>
          <li>Look at the target color code displayed above</li>
          <li>Click on the color box that matches the code</li>
          <li>Wrong choices will disappear</li>
          <li>Find the correct color to earn points!</li>
        </ul>
      </div>
    </div>
  );
};

export default ColorGuessingGame;