import { createClient } from '@supabase/supabase-js';
import { Player } from '../types';

// NOTE: In a real environment, these are populated via .env files
// const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || '';
// const SUPABASE_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || '';

// --- MOCK IMPLEMENTATION FOR DEMO ---
// Since we don't have the user's keys, we default to a LocalStorage implementation.
// To use Supabase, set USE_SUPABASE to true and provide keys.
const USE_SUPABASE = false; 

// Placeholders for when user adds keys
const SUPABASE_URL = 'https://xyz.supabase.co';
const SUPABASE_KEY = 'your-anon-key';

let supabase: any = null;

if (USE_SUPABASE && SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Local Storage Keys
const LS_PLAYERS_KEY = 'game_players_v1';

const getLocalPlayers = (): Player[] => {
  try {
    const data = localStorage.getItem(LS_PLAYERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalPlayers = (players: Player[]) => {
  localStorage.setItem(LS_PLAYERS_KEY, JSON.stringify(players));
};

export const supabaseService = {
  getTopScores: async (): Promise<Player[]> => {
    if (USE_SUPABASE && supabase) {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .order('high_score', { ascending: false })
        .limit(3);
      
      if (error) throw error;
      return data as Player[];
    } else {
      // Mock
      const players = getLocalPlayers();
      return players
        .sort((a, b) => b.high_score - a.high_score)
        .slice(0, 3);
    }
  },

  savePlayer: async (name: string, phone: string): Promise<Player> => {
    if (USE_SUPABASE && supabase) {
      // Check if exists
      const { data: existing } = await supabase
        .from('players')
        .select('*')
        .eq('phone', phone)
        .single();

      if (existing) {
        return existing as Player;
      }

      // Create new
      const { data, error } = await supabase
        .from('players')
        .insert([{ name, phone, high_score: 0 }])
        .select()
        .single();
      
      if (error) throw error;
      return data as Player;
    } else {
      // Mock
      const players = getLocalPlayers();
      let player = players.find(p => p.phone === phone);
      if (!player) {
        player = { id: Date.now(), name, phone, high_score: 0 };
        players.push(player);
        saveLocalPlayers(players);
      }
      return player;
    }
  },

  updateScore: async (phone: string, score: number): Promise<void> => {
    if (USE_SUPABASE && supabase) {
      // Fetch current score first to only update if higher
      const { data: player } = await supabase
        .from('players')
        .select('high_score')
        .eq('phone', phone)
        .single();
      
      if (player && score > player.high_score) {
        await supabase
          .from('players')
          .update({ high_score: score })
          .eq('phone', phone);
      }
    } else {
      // Mock
      const players = getLocalPlayers();
      const index = players.findIndex(p => p.phone === phone);
      if (index !== -1) {
        if (score > players[index].high_score) {
          players[index].high_score = score;
          saveLocalPlayers(players);
        }
      }
    }
  }
};
