import { LevelConfig, Brand } from './types';

export const CANVAS_WIDTH = 600; // Logical width, scaled by CSS
export const CANVAS_HEIGHT = 800; // Logical height

// Bag Dimensions
export const BAG_WIDTH_BASE = 120; 
export const BAG_HEIGHT = 90;
export const BAG_Y_OFFSET = 100; // Distance from bottom

// Object Dimensions
export const OBJECT_SIZE = 50; // For boosters/killers

// Logo sizing constraints (Max dimensions)
// We allow a slightly larger box so wide logos (like Safari) don't look tiny
export const LOGO_MAX_WIDTH = 80; 
export const LOGO_MAX_HEIGHT = 60;

export const BOOSTER_EMOJI = '⚡';
export const KILLER_EMOJI = '💣';

// IMPORTANT: Ensure these files exist in your public/logos/ directory
export const BRAND_LOGOS: Brand[] = [
  { name: 'Fruitbae', src: '/logos/fruitbae.png', fallbackColor: '#e91e63' },
  { name: 'Kulfi Shop', src: '/logos/kulfi.png', fallbackColor: '#f44336' },
  { name: 'Luxura', src: '/logos/luxura.png', fallbackColor: '#ffd700' },
  { name: 'Mochi', src: '/logos/mochi.png', fallbackColor: '#2196f3' },
  { name: 'Muffin House', src: '/logos/muffin.png', fallbackColor: '#795548' },
  { name: 'Pizza Hut', src: '/logos/pizzahut.png', fallbackColor: '#d32f2f' },
  { name: 'PVR', src: '/logos/pvr.png', fallbackColor: '#ffc107' },
  { name: 'Safari', src: '/logos/safari.png', fallbackColor: '#3f51b5' },
  { name: 'Selfie Tea', src: '/logos/selfie.png', fallbackColor: '#4caf50' },
  { name: 'Starbucks', src: '/logos/starbucks.png', fallbackColor: '#00704a' },
  { name: 'Adidas', src: '/logos/adidas.png', fallbackColor: '#000000' },
];

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    number: 1,
    duration: 60,
    spawnRate: 1500,
    baseSpeed: 3,
    hasBoosters: false,
    hasKillers: false,
    bgGradient: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
  },
  {
    number: 2,
    duration: 120,
    spawnRate: 1200,
    baseSpeed: 5,
    hasBoosters: true,
    hasKillers: true,
    bgGradient: 'linear-gradient(180deg, #312e81 0%, #1e1b4b 100%)',
  },
  {
    number: 3,
    duration: 180,
    spawnRate: 900,
    baseSpeed: 7,
    hasBoosters: true,
    hasKillers: true,
    bgGradient: 'linear-gradient(180deg, #881337 0%, #4c0519 100%)',
  }
];

export const getLevelConfig = (level: number): LevelConfig => {
  if (level <= LEVEL_CONFIGS.length) {
    return LEVEL_CONFIGS[level - 1];
  }
  return {
    number: level,
    duration: 120 + (level * 10),
    spawnRate: Math.max(400, 1000 - (level * 100)),
    baseSpeed: Math.min(15, 6 + level),
    hasBoosters: true,
    hasKillers: true,
    bgGradient: 'linear-gradient(180deg, #020617 0%, #000000 100%)',
  };
};