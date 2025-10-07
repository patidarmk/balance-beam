import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';

// Game constants
const BEAM_WIDTH = 300;
const BEAM_HEIGHT = 20;
const BALL_SIZE = 20;
const GRAVITY = 0.03;
const FRICTION = 0.995;
const TILT_SPEED = 0.8; // degrees to tilt per frame
const MAX_TILT = 25; // max tilt angle

export const BalanceBeamGame: React.FC = () => {
  const [beamAngle, setBeamAngle] = useState(0);
  const [ballPosition, setBallPosition] = useState(BEAM_WIDTH / 2);
  const [ballVelocity, setBallVelocity] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameOver'>('start');
  const [score, setScore] = useState(0);
  const [tilting, setTilting] = useState<'left' | 'right' | null>(null);

  const gameLoopRef = useRef<number>();
  const lastUpdateTimeRef = useRef<number>();
  const scoreIntervalRef = useRef<NodeJS.Timeout>();

  const resetGame = useCallback(() => {
    setBeamAngle(0);
    setBallPosition(BEAM_WIDTH / 2);
    setBallVelocity(0);
    setScore(0);
    setTilting(null);
    setGameState('playing');
  }, []);

  const startGame = () => {
    resetGame();
  };

  // Main game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    lastUpdateTimeRef.current = performance.now();
    scoreIntervalRef.current = setInterval(() => {
      setScore(s => s + 1);
    }, 100);

    let currentBeamAngle = 0;
    let currentBallVelocity = 0;
    let currentBallPosition = BEAM_WIDTH / 2;

    const gameLoop = (currentTime: number) => {
      const deltaTime = currentTime - (lastUpdateTimeRef.current || currentTime);
      lastUpdateTimeRef.current = currentTime;

      if (tilting === 'left') {
        currentBeamAngle = Math.max(-MAX_TILT, currentBeamAngle - TILT_SPEED);
      } else if (tilting === 'right') {
        currentBeamAngle = Math.min(MAX_TILT, currentBeamAngle + TILT_SPEED);
      }
      setBeamAngle(currentBeamAngle);

      const angleInRadians = (currentBeamAngle * Math.PI) / 180;
      const acceleration = GRAVITY * Math.sin(angleInRadians);
      currentBallVelocity = (currentBallVelocity + acceleration) * FRICTION;
      
      currentBallPosition = currentBallPosition + currentBallVelocity * (deltaTime / 16); // Normalize to ~60fps
      setBallPosition(currentBallPosition);

      if (currentBallPosition < 0 || currentBallPosition > BEAM_WIDTH) {
        setGameState('gameOver');
      } else {
        gameLoopRef.current = requestAnimationFrame(gameLoop);
      }
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current);
    };
  }, [gameState]);

  const handleTiltStart = (direction: 'left' | 'right') => {
    if (gameState === 'playing') setTilting(direction);
  };
  const handleTiltEnd = () => setTilting(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || gameState !== 'playing') return;
      if (e.key === 'ArrowLeft') handleTiltStart('left');
      else if (e.key === 'ArrowRight') handleTiltStart('right');
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      if (e.key === 'ArrowLeft' && tilting === 'left') handleTiltEnd();
      else if (e.key === 'ArrowRight' && tilting === 'right') handleTiltEnd();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, tilting]);

  return (
    <div className="relative flex flex-col items-center p-4 md:p-8 bg-gray-800/50 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-sm w-[350px] md:w-[400px] overflow-hidden">
      {gameState === 'start' && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
          <h2 className="text-4xl font-bold text-white mb-4">Balance Beam</h2>
          <Button onClick={startGame} className="text-lg px-8 py-6">Start Game</Button>
        </div>
      )}
      {gameState === 'gameOver' && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
          <h2 className="text-3xl font-bold text-white mb-2">Game Over</h2>
          <p className="text-xl text-gray-300 mb-4">Final Score: {score}</p>
          <Button onClick={resetGame} className="text-lg px-6 py-5">
            <RefreshCw className="mr-2 h-5 w-5" /> Try Again
          </Button>
        </div>
      )}

      <div className="text-2xl font-bold mb-4 text-white">Score: {score}</div>
      
      <div
        className="relative h-[200px] flex items-center justify-center mb-6"
        style={{ width: `${BEAM_WIDTH}px` }}
      >
        <div
          className="absolute bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg"
          style={{
            width: `${BEAM_WIDTH}px`,
            height: `${BEAM_HEIGHT}px`,
            transform: `rotate(${beamAngle}deg)`,
            transition: 'transform 50ms linear',
          }}
        >
          <div
            className="absolute bg-cyan-300 rounded-full shadow-md border-2 border-cyan-100"
            style={{
              width: `${BALL_SIZE}px`,
              height: `${BALL_SIZE}px`,
              left: `${ballPosition - BALL_SIZE / 2}px`,
              bottom: `${BEAM_HEIGHT}px`,
            }}
          />
        </div>
      </div>

      <div className="flex justify-between w-full">
        <Button
          onMouseDown={() => handleTiltStart('left')}
          onMouseUp={handleTiltEnd}
          onMouseLeave={handleTiltEnd}
          onTouchStart={(e) => { e.preventDefault(); handleTiltStart('left'); }}
          onTouchEnd={handleTiltEnd}
          disabled={gameState !== 'playing'}
          className="w-28 h-16 text-lg select-none"
        >
          <ArrowLeft size={32} />
        </Button>
        <Button
          onMouseDown={() => handleTiltStart('right')}
          onMouseUp={handleTiltEnd}
          onMouseLeave={handleTiltEnd}
          onTouchStart={(e) => { e.preventDefault(); handleTiltStart('right'); }}
          onTouchEnd={handleTiltEnd}
          disabled={gameState !== 'playing'}
          className="w-28 h-16 text-lg select-none"
        >
          <ArrowRight size={32} />
        </Button>
      </div>
      <p className="text-gray-400 mt-4 text-sm">Use arrow keys or buttons to tilt</p>
    </div>
  );
};