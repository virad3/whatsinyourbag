import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Player, Screen } from './types';
import StartScreen from './components/StartScreen';
import PlayerForm from './components/PlayerForm';
import GameEngine from './components/GameEngine';
import GameOverScreen from './components/GameOverScreen';
import { supabaseService } from './services/supabase';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.START);
  const [player, setPlayer] = useState<Player | null>(null);
  const [finalScore, setFinalScore] = useState<number>(0);
  const [topScores, setTopScores] = useState<Player[]>([]);
  const [isLoadingScores, setIsLoadingScores] = useState<boolean>(true);

  // Fetch scores on mount
  useEffect(() => {
    const fetchScores = async () => {
      try {
        const scores = await supabaseService.getTopScores();
        setTopScores(scores);
      } catch (error) {
        console.error("Failed to fetch scores", error);
      } finally {
        setIsLoadingScores(false);
      }
    };
    fetchScores();
  }, [currentScreen]); // Refetch when returning to screens

  const handleStartClick = () => {
    setCurrentScreen(Screen.DETAILS);
  };

  const handlePlayerSubmit = async (name: string, phone: string) => {
    try {
      // Save or fetch existing player
      const playerData = await supabaseService.savePlayer(name, phone);
      setPlayer(playerData);
      setCurrentScreen(Screen.GAME);
    } catch (error) {
      alert("Failed to save player details. Please try again.");
    }
  };

  const handleGameOver = async (score: number) => {
    setFinalScore(score);
    setCurrentScreen(Screen.GAME_OVER);
    
    if (player) {
      await supabaseService.updateScore(player.phone, score);
      // Refresh scores for the leaderboard
      const scores = await supabaseService.getTopScores();
      setTopScores(scores);
    }
  };

  const handleRetry = () => {
    setCurrentScreen(Screen.GAME);
  };

  const handleGoHome = () => {
    setCurrentScreen(Screen.START);
    setPlayer(null);
  };

  return (
    <div className="w-full h-[100dvh] overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center justify-center relative">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 text-6xl animate-bounce">👜</div>
        <div className="absolute bottom-20 right-20 text-6xl animate-pulse">💎</div>
        <div className="absolute top-1/2 left-1/4 text-4xl animate-float">🧢</div>
      </div>

      {/* 
        Responsive Container:
        - Mobile: w-full h-full (fills screen)
        - Tablet/Desktop (md+): h-[90vh] with aspect-ratio 3/4 (simulates a mobile screen)
        - Max width constraints to keep UI looking good
      */}
      <div className="relative z-10 w-full h-full md:h-[90vh] md:w-auto md:aspect-[3/4] md:max-w-md md:rounded-3xl md:shadow-2xl md:border md:border-white/10 md:bg-black/20 backdrop-blur-md overflow-hidden flex flex-col transition-all duration-300">
        
        {currentScreen === Screen.START && (
          <StartScreen 
            onPlay={handleStartClick} 
            topScores={topScores}
            isLoading={isLoadingScores}
          />
        )}

        {currentScreen === Screen.DETAILS && (
          <PlayerForm onSubmit={handlePlayerSubmit} />
        )}

        {currentScreen === Screen.GAME && player && (
          <GameEngine 
            playerName={player.name} 
            onGameOver={handleGameOver} 
          />
        )}

        {currentScreen === Screen.GAME_OVER && (
          <GameOverScreen 
            score={finalScore} 
            topScores={topScores} 
            onRetry={handleRetry} 
            onHome={handleGoHome}
          />
        )}

      </div>
    </div>
  );
};

export default App;