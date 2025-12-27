import React, { useState } from 'react';

interface PlayerFormProps {
  onSubmit: (name: string, phone: string) => void;
}

const PlayerForm: React.FC<PlayerFormProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!phone.trim()) {
      setError('Please enter your phone number');
      return;
    }
    // Basic phone validation (just checking length for simplicity)
    if (phone.length < 3) {
      setError('Please enter a valid phone number');
      return;
    }

    onSubmit(name.trim(), phone.trim());
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 w-full">
      <h2 className="text-3xl font-bold mb-8 text-white">Player Details</h2>
      
      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
            placeholder="Enter your name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
            placeholder="For leaderboard ID"
          />
          <p className="text-xs text-slate-500 mt-2">Used to track your high score.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full py-4 text-lg font-bold text-white bg-purple-600 rounded-xl shadow-lg hover:bg-purple-500 active:scale-95 transition mt-4"
        >
          Start Level 1
        </button>
      </form>
    </div>
  );
};

export default PlayerForm;