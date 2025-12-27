import React from 'react';
import { Player } from '../types';

interface GameOverScreenProps {
  score: number;
  topScores: Player[];
  onRetry: () => void;
  onHome: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, topScores, onRetry, onHome }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in space-y-6">
      
      <div className="animate-bounce mb-4">
        <span className="text-6xl">💀</span>
      </div>
      
      <div>
        <h1 className="text-4xl font-bold text-red-500 mb-2">GAME OVER</h1>
        <p className="text-slate-300">You ran out of lives!</p>
      </div>

      <div className="bg-white/10 rounded-2xl p-6 w-full max-w-xs backdrop-blur-md border border-white/10">
        <p className="text-sm uppercase tracking-wider text-slate-400 mb-1">Your Score</p>
        <p className="text-5xl font-mono font-bold text-white text-shadow">{score.toLocaleString()}</p>
      </div>

      <div className="w-full max-w-xs bg-black/40 rounded-xl p-4 border border-white/5">
        <h3 className="text-xs font-bold uppercase text-slate-500 mb-3 text-left">High Scores</h3>
        <div className="space-y-2">
           {topScores.map((player, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm border-b border-white/5 pb-1 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 w-4">{idx + 1}.</span>
                  <span className="text-slate-200">{player.name}</span>
                </div>
                <span className="text-yellow-500 font-mono">{player.high_score.toLocaleString()}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="flex flex-col w-full max-w-xs gap-3">
        <button
          onClick={onRetry}
          className="w-full py-3 text-lg font-bold text-white bg-purple-600 rounded-xl shadow-lg hover:bg-purple-500 transition"
        >
          Try Again
        </button>
        <button
          onClick={onHome}
          className="w-full py-3 text-lg font-bold text-slate-300 bg-slate-800 rounded-xl hover:bg-slate-700 transition"
        >
          Exit Game
        </button>
      </div>

    </div>
  );
};

export default GameOverScreen;