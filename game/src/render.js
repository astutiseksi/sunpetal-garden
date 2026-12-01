// Sunpetal Garden — everything drawn on the canvas: sky, lawn, fence, soil beds,
// crops at each of their five stages, the gardener and her watering can.

import { CROPS, FIELD, GRID, PALETTE, STAGE_NAMES } from './config.js';
import { bedIsRipe, seasonForDay } from './world.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';

/** Where the beds sit on the canvas: 4 columns, 3 rows, room for the gardener. */
export const BEDS = { x: 150, y: 70, w: 200, h: 128, gapX: 18, gapY: 22 };

export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: BEDS.x + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
  };
}

export function bedAtPoint(x, y) {
  for (let index = 0; index < GRID.cols * GRID.rows; index += 1) {
    const r = bedRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, x, y, size, petal, centre) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * size * 0.55, y + Math.sin(a) * size * 0.55, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

/** One crop plant at its stage, centred on (x, y) — the plant's soil line is y. */
export function drawCrop(ctx, crop, stage, x, y) {
  const leaf = crop.leaf;
  if (stage === 0) {
    ctx.fillStyle = '#5d3a1a';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(x + dx, y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const stemH = stage === 1 ? 14 : stage === 2 ? 30 : stage === 3 ? 44 : 52;
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - stemH);
  ctx.stroke();
  if (stage === 1) {
    drawLeaf(ctx, x - 8, y - 12, 9, -0.6, leaf);
    drawLeaf(ctx, x + 8, y - 12, 9, 0.6, leaf);
    return;
  }
  drawLeaf(ctx, x - 14, y - stemH * 0.45, 13, -0.7, leaf);
  drawLeaf(ctx, x + 14, y - stemH * 0.55, 13, 0.7, leaf);
  drawLeaf(ctx, x - 10, y - stemH * 0.8, 11, -0.5, leaf);
  drawLeaf(ctx, x + 10, y - stemH * 0.8, 11, 0.5, leaf);
  if (stage === 2) return;
  if (stage === 3) {
    drawFlower(ctx, x - 12, y - stemH - 4, 8, crop.flower, '#fff8dc');
    drawFlower(ctx, x + 12, y - stemH - 8, 8, crop.flower, '#fff8dc');
    drawFlower(ctx, x, y - stemH - 14, 9, crop.flower, '#fff8dc');
    return;
  }
  // Ripe: the crop's fruit, big and unmistakable.
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, y - 22, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e65100';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 40);
    ctx.lineTo(x, y - 48);
    ctx.stroke();
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 26);
    ctx.lineTo(x + 10, y - 26);
    ctx.lineTo(x, y - 6);
    ctx.closePath();
    ctx.fill();
  } else {
    for (const [dx, dy] of [[-14, -18], [12, -24], [0, -12]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawFlower(ctx, x + 16, y - stemH - 6, 7, crop.flower, '#fff8dc');
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, -26, -16, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6aa8';
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(38, 2);
  ctx.lineTo(38, 8);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb8e8';
  ctx.beginPath();
  ctx.arc(42, 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6aa8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-26, -2, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, anim) {
  ctx.fillStyle = PALETTE.water;
  for (let i = 0; i < 5; i += 1) {
    const dropY = y + ((anim * 46 + i * 13) % 46);
    ctx.beginPath();
    ctx.arc(x + (i - 2) * 9, dropY, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The gardener, bottom-left, holding the watering can when it is the tool. */
function drawGardener(ctx, world) {
  const x = 78;
  const y = 560;
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and green apron dress.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(x - 12, y + 26, 9, 32);
  ctx.fillRect(x + 3, y + 26, 9, 32);
  ctx.fillStyle = PALETTE.gardenerShirt;
  roundRect(ctx, x - 20, y - 8, 40, 38, 10);
  ctx.fill();
  // Arms: one holds the can when watering is the tool.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 2);
  ctx.lineTo(x + 34, y + 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 2);
  ctx.lineTo(x - 30, y + 12);
  ctx.stroke();
  // Head, straw hat, smile.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y - 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gardenerHat;
  ctx.beginPath();
  ctx.ellipse(x, y - 32, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 34, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(x - 5, y - 24, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 24, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (world.tool === 'water') drawWateringCan(ctx, x + 44, y + 20, 1, 0.25);
  if (world.tool === 'compost') {
    // A sack of compost in hand instead of the can.
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.ellipse(x + 44, y + 26, 16, 20, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x + 32, y + 2, 24, 8);
    ctx.fillStyle = '#4e342e';
    ctx.beginPath();
    ctx.arc(x + 38, y + 30, 3, 0, Math.PI * 2);
    ctx.arc(x + 50, y + 34, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBed(ctx, world, bed, index) {
  const r = bedRect(index);
  const wet = bed.moisture >= 40;
  ctx.fillStyle = PALETTE.bedShadow;
  roundRect(ctx, r.x + 4, r.y + 6, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.soilEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = wet ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const fy = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    drawCrop(ctx, crop, bed.stage, r.x + r.w / 2, r.y + r.h - 34);
    if (bedIsRipe(bed)) {
      ctx.fillStyle = '#fff8dc';
      ctx.font = 'bold 13px ' + '"Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✿ RIPE — press H to harvest ✿', r.x + r.w / 2, r.y + 18);
    }
  }
  // Fresh compost: dark rich mound at the bed's corner.
  if (world.lastComposted === index) {
    ctx.fillStyle = '#4e342e';
    for (const [dx, dy] of [[-70, 22], [-58, 28], [-64, 14]]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 40 + dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Moisture + fertility bars under the soil.
  const barY = r.y + r.h - 12;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 10, barY, r.w - 20, 5);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(r.x + 10, barY, (r.w - 20) * (bed.moisture / 100), 5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 10, barY + 7, r.w - 20, 4);
  ctx.fillStyle = '#8bc34a';
  ctx.fillRect(r.x + 10, barY + 7, (r.w - 20) * (bed.fertility / 100), 4);
  // Hover ring + selected-bed hint.
  if (world.hoverBed === index || world.lastWatered === index) {
    ctx.strokeStyle = world.hoverBed === index ? '#ffffff' : PALETTE.water;
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
    ctx.stroke();
  }
  // Bed label: crop + stage, or empty.
  ctx.fillStyle = 'rgba(255,248,231,0.95)';
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const label = bed.crop
    ? `${CROPS[bed.crop].name} · ${STAGE_NAMES[bed.stage]}`
    : 'Empty bed';
  ctx.fillText(label, r.x + 8, r.y + r.h + 15);
}

export function drawWorld(ctx, world, time) {
  const season = seasonForDay(world.day);
  // Sky and sun.
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#fff8e7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1150, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy] of [[220, 46], [520, 30], [860, 52]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 6, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lawn and picket fence.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 60, FIELD.width, FIELD.height - 60);
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(0, 52, FIELD.width, 6);
  for (let x = 8; x < FIELD.width; x += 34) {
    ctx.fillRect(x, 30, 12, 28);
  }
  for (const bed of world.beds) {
    drawBed(ctx, world, bed, world.beds.indexOf(bed));
  }
  drawGardener(ctx, world);
  // The can over the hovered bed, with falling drops, while watering — held
  // at the bed's right edge so it never covers the RIPE label.
  if (world.tool === 'water' && world.hoverBed >= 0) {
    const r = bedRect(world.hoverBed);
    drawWateringCan(ctx, r.x + r.w - 42, r.y + 34, 0.9, 0.5);
    drawDroplets(ctx, r.x + r.w - 10, r.y + 42, (time % 1));
  }
  if (world.waterAnim > 0 && world.lastWatered >= 0) {
    const r = bedRect(world.lastWatered);
    drawDroplets(ctx, r.x + r.w / 2, r.y + 10, world.waterAnim);
  }
}
