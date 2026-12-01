// Sunpetal Garden — mouse and keyboard: click a bed with the chosen tool,
// pick tools and seeds from the toolbar, or use the keys.

import { CROP_ORDER } from './config.js';
import { bedAtPoint } from './render.js';
import {
  TOOL_WATER, TOOL_PLANT, TOOL_HARVEST, TOOL_COMPOST,
  canPlant, plantSeed, waterBed, compostBed, harvestBed, setToast,
} from './world.js';

/** What a click on `bedIndex` does with the tool in hand. */
export function actOnBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return;
  if (world.tool === TOOL_WATER) {
    waterBed(world, bedIndex);
    setToast(world, bed.crop
      ? `Watered the ${bed.crop} bed — soil soaked.`
      : 'Watered an empty bed — plant a seed first!');
    return;
  }
  if (world.tool === TOOL_PLANT) {
    if (bed.crop !== null) {
      setToast(world, 'That bed is already planted.');
      return;
    }
    if (plantSeed(world, bedIndex, world.seedChoice)) {
      setToast(world, `Planted ${world.seedChoice}! Keep it watered.`);
    } else {
      setToast(world, `No ${world.seedChoice} seeds left — buy more in the shop.`);
    }
    return;
  }
  if (world.tool === TOOL_HARVEST) {
    const got = harvestBed(world, bedIndex);
    setToast(world, got
      ? `Harvested a ${got}! Sell it in the shop for suncoins.`
      : 'Nothing ripe here yet — wait for the ✿ RIPE ✿ sign.');
    return;
  }
  if (world.tool === TOOL_COMPOST) {
    const ok = compostBed(world, bedIndex);
    setToast(world, ok
      ? 'Compost spread — this bed is rich again and crops will grow faster.'
      : world.coins < 4
        ? 'Compost costs 4 ☀ — sell some harvest first.'
        : 'This bed is already at full fertility.');
  }
}

export function attachInput(canvas, world, onChange) {
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    world.hoverBed = bedAtPoint(p.x, p.y);
    onChange();
  });
  canvas.addEventListener('mouseleave', () => {
    world.hoverBed = -1;
    onChange();
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(event);
    const bed = bedAtPoint(p.x, p.y);
    if (bed >= 0) {
      actOnBed(world, bed);
      onChange();
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      onChange('sleep');
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      world.seedChoice = CROP_ORDER[Number(key) - 1];
      world.tool = TOOL_PLANT;
      onChange();
      return;
    }
    if (key === 'w') { world.tool = TOOL_WATER; onChange(); }
    if (key === 'h') { world.tool = TOOL_HARVEST; onChange(); }
    if (key === 'p') { world.tool = TOOL_PLANT; onChange(); }
    if (key === 'c') { world.tool = TOOL_COMPOST; onChange(); }
  });
  // Toolbar buttons and seed chips live in the DOM; wire them by id.
  for (const tool of [TOOL_WATER, TOOL_PLANT, TOOL_HARVEST, TOOL_COMPOST]) {
    const button = document.getElementById(`tool-${tool}`);
    if (button) {
      button.addEventListener('click', () => {
        world.tool = tool;
        onChange();
      });
    }
  }
  for (const cropId of CROP_ORDER) {
    const chip = document.getElementById(`seed-${cropId}`);
    if (chip) {
      chip.addEventListener('click', () => {
        world.seedChoice = cropId;
        world.tool = TOOL_PLANT;
        onChange();
      });
    }
  }
  const sleepButton = document.getElementById('sleep-btn');
  if (sleepButton) sleepButton.addEventListener('click', () => onChange('sleep'));
  const sellButton = document.getElementById('sell-btn');
  if (sellButton) sellButton.addEventListener('click', () => onChange('sell'));
  // Buy buttons are re-created by the inventory render, so main.js wires them
  // there; wiring them here too would buy two seeds per click.
}
