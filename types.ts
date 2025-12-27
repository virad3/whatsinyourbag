export enum Screen {
  START,
  DETAILS,
  GAME,
  GAME_OVER
}

export interface Player {
  id?: number;
  name: string;
  phone: string;
  high_score: number;
}

export interface GameState {
  lives: number;
  score: number;
  level: number;
  timeLeft: number;
  isPlaying: boolean;
}

export interface FallingObject {
  id: number;
  x: number;
  y: number;
  type: 'logo' | 'booster' | 'killer';
  speed: number;
  width: number;
  height: number;
  icon: string; // Used for alt text or fallback
  image?: HTMLImageElement; // The loaded image object
  bgColor?: string; // Fallback color
  textColor?: string; // Fallback color
}

export interface LevelConfig {
  number: number;
  duration: number; // in seconds
  spawnRate: number; // ms between spawns
  baseSpeed: number;
  hasBoosters: boolean;
  hasKillers: boolean;
  bgGradient: string;
}

export interface Bag {
  x: number;
  width: number;
  height: number;
  color: string;
}

export interface Brand {
  name: string;
  src: string; // Path to image
  fallbackColor: string;
}