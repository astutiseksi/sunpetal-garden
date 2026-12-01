// Sunpetal Garden — boot, game loop, HUD sync, day-end toast and the
// deterministic screenshot hooks (?shot=cover|water|harvest|summary&seed=N).

import { CROPS, CROP_ORDER, SEASON_LENGTH } from './config.js';
import { createWorld, sleep, sellHarvest, buySeed, setToast, seasonSummary, seasonForDay, EVENT_SEASON_OVER } from './world.js';
import { drawWorld, SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');

const world = createWorld(seed);
let screen = SCREEN_PLAY;
let summary = null;

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  summary = staged.summary ?? null;
}

function seasonDayLabel() {
  const season = seasonForDay(Math.min(world.day, SEASON_LENGTH));
  return `Day ${Math.min(world.day, SEASON_LENGTH)} / ${SEASON_LENGTH} — ${season.name}`;
}

function renderCalendar() {
  const strip = document.getElementById('calendar');
  if (!strip) return;
  strip.innerHTML = '';
  for (let day = 1; day <= SEASON_LENGTH; day += 1) {
    const dot = document.createElement('span');
    dot.className = 'cal-day';
    const season = seasonForDay(day);
    dot.classList.add(`cal-${season.id}`);
    if (day === Math.min(world.day, SEASON_LENGTH)) dot.classList.add('cal-today');
    if (day < world.day) dot.classList.add('cal-past');
    dot.textContent = String(day);
    dot.title = `${season.name} — Day ${day}`;
    strip.appendChild(dot);
  }
  const label = document.getElementById('day-label');
  if (label) label.textContent = seasonDayLabel();
}

function renderInventory() {
  const seedsEl = document.getElementById('seed-list');
  if (seedsEl) {
    seedsEl.innerHTML = CROP_ORDER.map((id) => {
      const crop = CROPS[id];
      return `<div class="inv-row"><span>${crop.name} seed</span><b>×${world.seeds[id]}</b>`
        + `<button id="buy-${id}" title="Buy one ${crop.name} seed">Buy ${crop.seedCost}☀</button></div>`;
    }).join('');
    for (const id of CROP_ORDER) {
      const buy = document.getElementById(`buy-${id}`);
      if (buy) buy.addEventListener('click', () => handleAction(`buy:${id}`));
    }
  }
  const harvestEl = document.getElementById('harvest-list');
  if (harvestEl) {
    harvestEl.innerHTML = CROP_ORDER.map((id) => {
      const crop = CROPS[id];
      return `<div class="inv-row"><span>${crop.name}</span><b>×${world.harvest[id]}</b>`
        + `<span class="muted">sells ${crop.sellPrice}☀</span></div>`;
    }).join('');
  }
  const coinsEl = document.getElementById('coins');
  if (coinsEl) coinsEl.textContent = `${world.coins} ☀ suncoins`;
  const statsEl = document.getElementById('stats');
  if (statsEl) {
    statsEl.textContent = `Planted ${world.plantedCount} · Watered ${world.wateredCount} · Harvested ${world.harvestedCount}`;
  }
}

function renderToolbar() {
  for (const tool of ['water', 'plant', 'harvest', 'compost']) {
    const button = document.getElementById(`tool-${tool}`);
    if (button) button.classList.toggle('active', world.tool === tool);
  }
  for (const id of CROP_ORDER) {
    const chip = document.getElementById(`seed-${id}`);
    if (chip) {
      chip.classList.toggle('active', world.seedChoice === id && world.tool === 'plant');
      chip.querySelector('b').textContent = `×${world.seeds[id]}`;
    }
  }
}

function renderToast() {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = world.toast;
  toast.style.opacity = world.toast ? '1' : '0';
}

function renderSummary() {
  const panel = document.getElementById('summary-panel');
  if (!panel) return;
  if (screen === SCREEN_SUMMARY && summary) {
    panel.style.display = 'block';
    document.getElementById('sum-planted').textContent = String(summary.planted);
    document.getElementById('sum-watered').textContent = String(summary.watered);
    document.getElementById('sum-harvested').textContent = String(summary.harvested);
    document.getElementById('sum-earned').textContent = `${summary.earned} ☀`;
    document.getElementById('sum-coins').textContent = `${summary.coins} ☀`;
  } else {
    panel.style.display = 'none';
  }
}

function renderAll() {
  renderCalendar();
  renderInventory();
  renderToolbar();
  renderToast();
  renderSummary();
}

function handleAction(action) {
  if (action === 'sleep') {
    const result = sleep(world);
    if (result.events === EVENT_SEASON_OVER) {
      summary = seasonSummary(world);
      screen = SCREEN_SUMMARY;
      setToast(world, 'The season is over — see how your garden did!');
    }
  } else if (action === 'sell') {
    const earned = sellHarvest(world);
    setToast(world, earned > 0
      ? `Sold the harvest for ${earned} ☀ suncoins!`
      : 'Nothing to sell yet — harvest a ripe crop first.');
  } else if (typeof action === 'string' && action.startsWith('buy:')) {
    const cropId = action.slice(4);
    setToast(world, buySeed(world, cropId)
      ? `Bought one ${CROPS[cropId].name} seed.`
      : `Not enough suncoins for a ${CROPS[cropId].name} seed.`);
  }
  renderAll();
}

attachInput(canvas, world, (action) => {
  if (typeof action === 'string') handleAction(action);
  else renderAll();
});

renderAll();

// Test hook: the play-tester drives the real rules through this handle.
window.sunpetal = {
  world,
  sleep: () => handleAction('sleep'),
  sell: () => handleAction('sell'),
  buy: (id) => handleAction(`buy:${id}`),
  screen: () => screen,
  summary: () => summary,
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (world.waterAnim > 0) world.waterAnim = Math.max(0, world.waterAnim - dt * 1.4);
  if (world.toastUntil > 0) {
    world.toastUntil -= dt;
    if (world.toastUntil <= 0) {
      world.toast = '';
      renderToast();
    }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawWorld(ctx, world, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
