// Sunpetal Garden — every tuning number, crop and colour in one place.
// The garden is a fixed logical playfield; the renderer scales it to the window.

export const FIELD = { width: 1280, height: 720 };

/** Beds: 4 columns by 3 rows of soil. */
export const GRID = { cols: 4, rows: 3 };

/** A season lasts 30 days: Spring 1-10, Summer 11-20, Autumn 21-30. */
export const SEASON_LENGTH = 30;
export const SEASONS = [
  { id: 'spring', name: 'Spring', start: 1, end: 10, sky: '#bfe8ff', grass: '#7ec850' },
  { id: 'summer', name: 'Summer', start: 11, end: 20, sky: '#ffe9a8', grass: '#5da83c' },
  { id: 'autumn', name: 'Autumn', start: 21, end: 30, sky: '#ffd9b0', grass: '#c98a3d' },
];

/**
 * Five crops, each on its own schedule: cheap fast carrots for quick coins, slow
 * pumpkins and moonberries for the big autumn payoff. A crop grows one stage per
 * `daysPerStage` days of good watering, faster in its best season.
 */
export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Carrot', seedCost: 2, sellPrice: 8,
    daysPerStage: 1, stages: 5, waterNeed: 35, bestSeason: 'spring',
    leaf: '#3f9e3f', fruit: '#ff7f2a', flower: '#ffffff',
  },
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', seedCost: 4, sellPrice: 14,
    daysPerStage: 1, stages: 5, waterNeed: 40, bestSeason: 'summer',
    leaf: '#2f8f4f', fruit: '#ffd23f', flower: '#ff9f1c',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedCost: 5, sellPrice: 20,
    daysPerStage: 1, stages: 5, waterNeed: 45, bestSeason: 'summer',
    leaf: '#2e7d32', fruit: '#e53935', flower: '#fff176',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', seedCost: 8, sellPrice: 32,
    daysPerStage: 2, stages: 5, waterNeed: 50, bestSeason: 'autumn',
    leaf: '#6a4fa3', fruit: '#7c5cff', flower: '#c9b8ff',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedCost: 6, sellPrice: 30,
    daysPerStage: 2, stages: 5, waterNeed: 55, bestSeason: 'autumn',
    leaf: '#33691e', fruit: '#ff8f00', flower: '#ffb74d',
  },
};
export const CROP_ORDER = ['carrot', 'sunpetal', 'tomato', 'moonberry', 'pumpkin'];

/** Growth stage names, shown on the bed and in the harvest toast. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Ripe'];

/** Soil rules: water below the need stalls growth; dry beds lose a little fertility. */
export const SOIL = {
  waterPerCan: 60,
  dryPerDay: 35,
  fertilityStart: 70,
  fertilityPerHarvest: 10,
  fertilityPerDay: 2,
};

/** Compost: a paid soil treatment — restores tired beds so crops grow faster. */
export const COMPOST = { cost: 4, fertility: 35 };

/** Season bonus: a crop in its best season grows half again as fast. */
export const SEASON_BONUS = 1.5;
export const OFF_SEASON = 0.85;

/** Starting purse and seed pouch. */
export const START = {
  coins: 24,
  seeds: { carrot: 3, sunpetal: 2, tomato: 1, moonberry: 0, pumpkin: 0 },
};

export const PALETTE = {
  sky: '#bfe8ff',
  grass: '#7ec850',
  fence: '#a9743f',
  soilDry: '#b98a56',
  soilWet: '#6f4a26',
  soilEdge: '#8a5a2b',
  bedShadow: 'rgba(0,0,0,0.18)',
  panel: '#fff8e7',
  panelEdge: '#d9b380',
  ink: '#3a2a18',
  muted: '#7a5c38',
  accent: '#e8873a',
  water: '#4aa3df',
  gardenerShirt: '#4caf50',
  gardenerHat: '#ffd23f',
  toast: '#2e4d1f',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
