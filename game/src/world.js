// Sunpetal Garden — the garden itself: beds, soil, seeds, coins and the day.
// One bed holds one crop; moisture and fertility carry between days, so a bed
// watered today still helps tomorrow, and a bed harvested often goes tired.

import {
  CROPS, CROP_ORDER, GRID, SEASONS, SEASON_LENGTH, SEASON_BONUS, OFF_SEASON,
  SOIL, START, COMPOST,
} from './config.js';
import { createRandom } from './random.js';

export const TOOL_WATER = 'water';
export const TOOL_PLANT = 'plant';
export const TOOL_HARVEST = 'harvest';
export const TOOL_COMPOST = 'compost';

export const EVENT_SLEPT = 1;
export const EVENT_SEASON_OVER = 2;

export function seasonForDay(day) {
  for (const season of SEASONS) {
    if (day >= season.start && day <= season.end) return season;
  }
  return SEASONS[SEASONS.length - 1];
}

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const beds = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      beds.push({
        row, col,
        crop: null, stage: 0, stageDays: 0,
        moisture: 45 + Math.floor(random() * 20),
        fertility: SOIL.fertilityStart,
      });
    }
  }
  return {
    random,
    beds,
    day: 1,
    coins: START.coins,
    seeds: { ...START.seeds },
    harvest: { carrot: 0, sunpetal: 0, tomato: 0, moonberry: 0, pumpkin: 0 },
    sold: 0,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    tool: TOOL_WATER,
    seedChoice: 'sunpetal',
    hoverBed: -1,
    lastWatered: -1,
    lastComposted: -1,
    waterAnim: 0,
    toast: '',
    toastUntil: 0,
    seasonOver: false,
    log: [],
  };
}

/** A crop's growth speed today: best season grows faster, tired soil slower. */
export function growthRate(world, bed) {
  const crop = CROPS[bed.crop];
  const season = seasonForDay(world.day);
  const seasonFactor = crop.bestSeason === season.id ? SEASON_BONUS : OFF_SEASON;
  const soilFactor = 0.7 + bed.fertility / 200;
  return seasonFactor * soilFactor;
}

export function bedIsRipe(bed) {
  return bed.crop !== null && bed.stage >= CROPS[bed.crop].stages - 1;
}

export function canPlant(world, bed, cropId) {
  return bed.crop === null && world.seeds[cropId] > 0;
}

export function plantSeed(world, bedIndex, cropId) {
  const bed = world.beds[bedIndex];
  if (!bed || bed.crop !== null) return false;
  if (world.seeds[cropId] <= 0) return false;
  world.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.stage = 0;
  bed.stageDays = 0;
  world.plantedCount += 1;
  return true;
}

export function waterBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return false;
  bed.moisture = Math.min(100, bed.moisture + SOIL.waterPerCan);
  world.lastWatered = bedIndex;
  world.waterAnim = 1;
  world.wateredCount += 1;
  return true;
}

/**
 * Spread compost on a bed: costs suncoins, restores fertility, and the bed
 * grows faster until the next harvest wears it down again.
 */
export function compostBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return false;
  if (world.coins < COMPOST.cost) return false;
  if (bed.fertility >= 100) return false;
  world.coins -= COMPOST.cost;
  bed.fertility = Math.min(100, bed.fertility + COMPOST.fertility);
  world.lastComposted = bedIndex;
  return true;
}

export function harvestBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed || !bedIsRipe(bed)) return null;
  const cropId = bed.crop;
  world.harvest[cropId] += 1;
  world.harvestedCount += 1;
  bed.crop = null;
  bed.stage = 0;
  bed.stageDays = 0;
  bed.fertility = Math.max(0, bed.fertility - SOIL.fertilityPerHarvest);
  return cropId;
}

/** Sell every harvested crop for suncoins. Returns the coins earned. */
export function sellHarvest(world) {
  let earned = 0;
  for (const cropId of CROP_ORDER) {
    earned += world.harvest[cropId] * CROPS[cropId].sellPrice;
    world.harvest[cropId] = 0;
  }
  world.coins += earned;
  world.sold += earned;
  return earned;
}

/** Buy one seed pouch of `cropId` when the purse covers it. */
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedCost) return false;
  world.coins -= crop.seedCost;
  world.seeds[cropId] += 1;
  return true;
}

export function setToast(world, text) {
  world.toast = text;
  world.toastUntil = 1.2;
}

/**
 * End the day: crops with enough water grow a stage-step, soil dries out and
 * loses a little fertility, and the calendar moves on. Returns a summary line
 * for the day-end toast.
 */
export function sleep(world) {
  if (world.seasonOver) return { grown: 0, ripened: [], events: EVENT_SEASON_OVER };
  let grown = 0;
  const ripened = [];
  for (const bed of world.beds) {
    bed.moisture = Math.max(0, bed.moisture - SOIL.dryPerDay - Math.floor(world.random() * 10));
    bed.fertility = Math.max(0, bed.fertility - SOIL.fertilityPerDay);
    if (bed.crop === null) continue;
    const crop = CROPS[bed.crop];
    if (bed.moisture < crop.waterNeed) continue;
    bed.stageDays += growthRate(world, bed);
    while (bed.stageDays >= crop.daysPerStage && bed.stage < crop.stages - 1) {
      bed.stageDays -= crop.daysPerStage;
      bed.stage += 1;
      grown += 1;
      if (bed.stage === crop.stages - 1) ripened.push(crop.name);
    }
  }
  world.day += 1;
  if (world.day > SEASON_LENGTH) {
    world.seasonOver = true;
    return { grown, ripened, events: EVENT_SEASON_OVER };
  }
  const summary = ripened.length > 0
    ? `Day ${world.day - 1} done: ${grown} stage${grown === 1 ? '' : 's'} grown — ${ripened.join(', ')} ripe!`
    : `Day ${world.day - 1} done: ${grown} stage${grown === 1 ? '' : 's'} grown. Water thirsty beds!`;
  setToast(world, summary);
  world.log.push(summary);
  return { grown, ripened, events: EVENT_SLEPT };
}

/** One-line season report for the end-of-season panel. */
export function seasonSummary(world) {
  return {
    planted: world.plantedCount,
    watered: world.wateredCount,
    harvested: world.harvestedCount,
    earned: world.sold,
    coins: world.coins,
  };
}
