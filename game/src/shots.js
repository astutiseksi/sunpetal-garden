// Sunpetal Garden — scripted demo states for the screenshots. Each scene plays
// the real rules forward from a fresh world (plant, water, sleep) so the frame is
// what a short game really looks like, and the same seed always gives the same frame.

import {
  plantSeed, waterBed, harvestBed, sleep, sellHarvest,
  seasonSummary, EVENT_SEASON_OVER,
} from './world.js';
import { SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';

/**
 * Play forward to `targetDay`: on each day, plant what `plan` says for that day,
 * water every planted bed (unless `dryBeds` lists it), then sleep.
 * `plan` is { dayNumber: [[bedIndex, cropId], ...] }.
 */
function advanceTo(world, targetDay, plan, dryBeds = []) {
  while (world.day < targetDay) {
    const today = plan[world.day] ?? [];
    for (const [bedIndex, cropId] of today) plantSeed(world, bedIndex, cropId);
    for (let index = 0; index < world.beds.length; index += 1) {
      const bed = world.beds[index];
      if (bed.crop !== null && !dryBeds.includes(index)) waterBed(world, index);
    }
    world.waterAnim = 0;
    sleep(world);
  }
  const today = plan[world.day] ?? [];
  for (const [bedIndex, cropId] of today) plantSeed(world, bedIndex, cropId);
}

const COVER_PLAN = {
  1: [[0, 'carrot'], [1, 'sunpetal'], [2, 'tomato'], [3, 'moonberry'], [4, 'pumpkin']],
  6: [[5, 'carrot'], [6, 'tomato'], [7, 'sunpetal']],
  10: [[8, 'moonberry'], [9, 'pumpkin'], [10, 'carrot']],
};

const HARVEST_PLAN = {
  1: [
    [0, 'carrot'], [1, 'sunpetal'], [2, 'tomato'], [3, 'moonberry'],
    [4, 'pumpkin'], [5, 'carrot'], [6, 'tomato'], [7, 'sunpetal'],
    [8, 'moonberry'], [9, 'pumpkin'], [10, 'carrot'], [11, 'tomato'],
  ],
};

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  // A full seed pouch for the demo: the scenes plant every crop, including
  // the ones the starting pouch does not hold.
  world.seeds = { carrot: 6, sunpetal: 6, tomato: 6, moonberry: 6, pumpkin: 6 };
  if (name === 'water') {
    advanceTo(world, 5, { 1: [[0, 'carrot'], [1, 'sunpetal'], [2, 'tomato']] }, [2]);
    waterBed(world, 0);
    world.hoverBed = 2;
    world.tool = 'water';
    world.coins = 18;
    return { screen: SCREEN_PLAY, summary: null };
  }
  if (name === 'harvest') {
    advanceTo(world, 28, HARVEST_PLAN);
    for (const bedIndex of [0, 1, 2, 5, 6]) harvestBed(world, bedIndex);
    world.coins = 86;
    world.tool = 'harvest';
    world.hoverBed = 3;
    return { screen: SCREEN_PLAY, summary: null };
  }
  if (name === 'summary') {
    advanceTo(world, 28, HARVEST_PLAN);
    for (let index = 0; index < world.beds.length; index += 1) harvestBed(world, index);
    sellHarvest(world);
    advanceTo(world, 30, {});
    const result = sleep(world);
    if (result.events === EVENT_SEASON_OVER) {
      return { screen: SCREEN_SUMMARY, summary: seasonSummary(world) };
    }
    return { screen: SCREEN_PLAY, summary: null };
  }
  // Default: cover — mid-summer garden, beds at mixed stages, can in hand.
  advanceTo(world, 12, COVER_PLAN);
  harvestBed(world, 5);
  world.coins = 47;
  world.tool = 'water';
  world.hoverBed = 2;
  world.lastWatered = 2;
  world.waterAnim = 0.6;
  return { screen: SCREEN_PLAY, summary: null };
}
