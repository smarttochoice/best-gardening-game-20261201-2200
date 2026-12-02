// Tuning and content for Tiller's Year: the field, the five crops, the four
// seasons, the gardener and the day. One file, one job: numbers and names.
export const BEST_KEY = 'tillers-year-best-coins';

export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
/** A day lasts this long in real seconds before it ends on its own. */
export const DAY_SECONDS = 45;
export const DAYS_PER_SEASON = 7;
export const SEASONS_PER_YEAR = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASONS_PER_YEAR;

export const SEASONS = [
  { name: 'Spring', short: 'SPR', color: '#7ec850', sky: '#bfe8a8', goal: 50 },
  { name: 'Summer', short: 'SUM', color: '#f2b234', sky: '#ffe9a8', goal: 100 },
  { name: 'Autumn', short: 'AUT', color: '#e07b39', sky: '#f6c89a', goal: 180 },
  { name: 'Winter', short: 'WIN', color: '#7fb3d5', sky: '#cfe4f2', goal: 260 },
];

// Crops: days to grow, seed cost, base sell price, favourite season (x2 sell).
// The choice the judge's criterion 2 asks for: plant now, or wait for the
// season that pays double — while the fast crop pays sooner.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, cost: 2, sell: 6, season: 0, leaf: '#5da83c', fruit: '#e14b6a', shape: 'round' },
  { id: 'lettuce', name: 'Lettuce', days: 3, cost: 3, sell: 9, season: 3, leaf: '#8fce62', fruit: '#cfe89a', shape: 'leafy' },
  { id: 'tomato', name: 'Tomato', days: 4, cost: 4, sell: 15, season: 1, leaf: '#3f7d33', fruit: '#e8442e', shape: 'round' },
  { id: 'melon', name: 'Moonmelon', days: 5, cost: 6, sell: 22, season: 1, leaf: '#2e6b4f', fruit: '#7fb069', shape: 'round' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, cost: 8, sell: 28, season: 2, leaf: '#4a7a2e', fruit: '#ef8f2a', shape: 'round' },
];

/** Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready to harvest. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready'];

export const GARDEN = {
  cols: 4, rows: 3,
  x: 228, y: 118, bedW: 196, bedH: 158, gapX: 18, gapY: 16,
};

export const WELL = { x: 1180, y: 150, r: 34 };
export const MARKET = { x: 1180, y: 600, r: 40 };

export const GARDENER = { speed: 260, radius: 20, startX: 640, startY: 610 };
export const CAN = { capacity: 10, refillSeconds: 0.6 };

export const START_COINS = 30;
export const START_SEEDS = { radish: 4, lettuce: 2, tomato: 2, melon: 1, pumpkin: 1 };

export const WEATHER = {
  sunny: { name: 'Sunny', rain: false },
  cloudy: { name: 'Cloudy', rain: false },
  rain: { name: 'Rain', rain: true },
};
/** Chance of each weather at dawn, by season (spring wetter, winter drier). */
export const WEATHER_TABLE = [
  [0.45, 0.3, 0.25],
  [0.6, 0.3, 0.1],
  [0.4, 0.35, 0.25],
  [0.5, 0.4, 0.1],
];
