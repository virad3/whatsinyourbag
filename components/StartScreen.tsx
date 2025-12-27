import React from 'react';
import { Player } from '../types';

interface StartScreenProps {
  onPlay: () => void;
  topScores: Player[];
  isLoading: boolean;
}

const StartScreen: React.FC<StartScreenProps> = ({ onPlay, topScores, isLoading }) => {
  return (
    <div className="flex flex-col items-center justify-between h-full p-8 text-center animate-fade-in overflow-y-auto">
      <div className="mt-4 md:mt-8 flex-shrink-0">
        <div className="w-24 h-24 md:w-32 md:h-32 mx-auto bg-white/20 rounded-full flex items-center justify-center mb-6 shadow-lg backdrop-blur-sm border border-white/30">
          <span className="text-5xl md:text-6xl">🛍️</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-200 mb-2 drop-shadow-sm">
          What's in your bag?
        </h1>
        <p className="text-slate-300 text-base md:text-lg">Catch the luxury, dodge the bombs!</p>
      </div>

      <div className="w-full max-w-xs space-y-4 my-6">
        <button
          onClick={onPlay}
          className="w-full py-4 text-xl font-bold text-white bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl shadow-lg transform transition hover:scale-105 active:scale-95 hover:shadow-xl ring-2 ring-white/20"
        >
          PLAY GAME
        </button>
      </div>

      <div className="w-full max-w-xs bg-black/30 rounded-2xl p-4 backdrop-blur-md border border-white/5 flex-shrink-0 mb-4 md:mb-0">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Top Collectors</h2>
        {isLoading ? (
          <div className="text-slate-500 text-sm animate-pulse">Loading scores...</div>
        ) : (
          <div className="space-y-2">
            {topScores.length === 0 ? (
              <p className="text-slate-500 text-sm italic">Be the first to play!</p>
            ) : (
              topScores.map((player, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`
                      flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold
                      ${idx === 0 ? 'bg-yellow-400 text-yellow-900' : 
                        idx === 1 ? 'bg-slate-300 text-slate-900' : 
                        'bg-amber-700 text-amber-100'}
                    `}>
                      {idx + 1}
                    </span>
                    <span className="text-white font-medium truncate max-w-[120px]">{player.name}</span>
                  </div>
                  <span className="text-pink-300 font-mono font-bold">{player.high_score.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StartScreen;