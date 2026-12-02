// Everything on screen: one file, one job — draw the garden, the gardener
// with the watering can in hand, the seed and harvest inventories, the
// season calendar, and the title / pause / year-end screens. All art is
// drawn in code; nothing is loaded from a file.
import {
  CROPS, DAY_SECONDS, DAYS_PER_SEASON, GARDEN, MARKET, SEASONS, VIEW, WELL,
  YEAR_DAYS,
} from './config.js';
import { bedCentre, bedRect, cropById, seasonGoalMet, STAGE_NAMES } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL_X = 8;
const PANEL_W = 204;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColor(moisture) {
  // Dry pale tan -> wet dark loam.
  const dry = [196, 154, 102];
  const wet = [96, 66, 38];
  const c = dry.map((d, i) => Math.round(d + (wet[i] - d) * moisture));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawCrop(ctx, crop, stage, cx, baseY, scale, t, withered) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  if (withered) {
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -14, -18, -10); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -12, 16, -4); ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.ellipse(-14, -8, 7, 3, -0.5, 0, Math.PI * 2); ctx.ellipse(12, -2, 6, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#5a3a22';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 3.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    return;
  }
  // Stem.
  const sway = Math.sin(t * 1.6 + cx * 0.05) * (stage >= 2 ? 2 : 1);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = stage >= 3 ? 5 : 3.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway, -18, sway * 1.5, stage === 1 ? -14 : -30); ctx.stroke();
  if (stage === 1) {
    ctx.fillStyle = '#7ec850';
    ctx.beginPath(); ctx.ellipse(-8, -12, 8, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -12, 8, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const [lx, ly, rx, ry] of [[-14, -16, 0.5, 0], [14, -18, -0.5, 0], [-10, -26, 0.9, 0], [12, -26, -0.9, 0]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 11, 5, rx, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 2) { ctx.restore(); return; }
  // Fruit / heads.
  ctx.fillStyle = crop.fruit;
  const fruits = stage === 3
    ? [[-8, -30, 5], [9, -32, 5], [0, -38, 4.5]]
    : [[-11, -30, 7.5], [11, -32, 7.5], [0, -40, 7], [-2, -24, 6]];
  for (const [fx, fy, fr] of fruits) { ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill(); }
  if (crop.shape === 'leafy') {
    ctx.fillStyle = '#cfe89a';
    ctx.beginPath(); ctx.ellipse(0, -30, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) {
    // Ready glow + sparkles.
    ctx.strokeStyle = 'rgba(255, 214, 64, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -26, 34 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd640';
    for (const [sx, sy] of [[-26, -44], [24, -48], [28, -14]]) {
      const s = 3 + Math.sin(t * 4 + sx) * 1.2;
      ctx.beginPath(); ctx.arc(sx, sy, s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBed(ctx, bed, t, hover) {
  const r = bedRect(bed);
  ctx.save();
  ctx.fillStyle = soilColor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 35, 15, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(60, 35, 15, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y); ctx.stroke();
  }
  if (bed.moisture > 0.7) {
    ctx.fillStyle = 'rgba(120, 180, 255, 0.25)';
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
    ctx.fill();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 26;
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const pop = bed.justPlanted > 0 ? 1 + bed.justPlanted * 0.3 : 1;
    drawCrop(ctx, crop, bed.stage, cx, baseY, pop, t, bed.withered);
    ctx.fillStyle = bed.withered ? '#ffd27d' : '#fff8e6';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    const label = bed.withered ? `${crop.name} — withered!` : `${crop.name} · ${STAGE_NAMES[bed.stage]}`;
    ctx.fillText(label, cx, r.y + 20);
    if (bed.stage === 4 && !bed.withered) {
      ctx.fillStyle = '#ffd640';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('READY — press H or click to harvest', cx, r.y + r.h - 8);
    }
  } else {
    ctx.fillStyle = 'rgba(255, 248, 230, 0.75)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, r.y + r.h / 2 - 4);
    ctx.fillText('click to plant', cx, r.y + r.h / 2 + 14);
  }
  if (bed.justWatered > 0) {
    ctx.strokeStyle = `rgba(140, 200, 255, ${bed.justWatered})`;
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
    ctx.stroke();
  }
  if (hover) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 13);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGardener(ctx, gx, gy, facing, walking, watering, t, canWater, canMax) {
  ctx.save();
  ctx.translate(gx, gy);
  const bob = walking ? Math.sin(t * 10) * 2 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 16, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 5;
  const step = walking ? Math.sin(t * 10) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-6 + step, 15); ctx.moveTo(6, 2); ctx.lineTo(6 - step, 15); ctx.stroke();
  // Body: green apron over shirt.
  ctx.fillStyle = '#3f7d33';
  roundRect(ctx, -13, -16 + bob, 26, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#7a5a34';
  roundRect(ctx, -10, -8 + bob, 20, 12, 4);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -24 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -30 + bob, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b64a';
  ctx.beginPath(); ctx.arc(0, -31 + bob, 9, Math.PI, 0); ctx.fill();
  // Watering can in hand (right side, tilts when watering).
  const tilt = watering ? -0.7 : -0.15;
  ctx.save();
  ctx.translate(14 * facing, -8 + bob);
  ctx.rotate(tilt);
  ctx.fillStyle = '#5b8fd6';
  roundRect(ctx, -2, -6, 20, 13, 4);
  ctx.fill();
  ctx.fillStyle = '#4a7cc0';
  ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(28, -8); ctx.lineTo(28, 2); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(4, -11, 8, 5);
  ctx.restore();
  // Water droplets while watering.
  if (watering) {
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let i = 0; i < 5; i += 1) {
      const dx = 30 + i * 4 + Math.sin(t * 6 + i) * 2;
      const dy = 4 + ((t * 60 + i * 14) % 34);
      ctx.beginPath(); ctx.arc(dx * facing, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Can meter above the head.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, -18, -52 + bob, 36, 7, 3);
  ctx.fill();
  ctx.fillStyle = canWater > 0 ? '#6db3ff' : '#e05a4e';
  const w = 34 * (canWater / canMax);
  if (w > 0) { roundRect(ctx, -17, -51 + bob, w, 5, 2); ctx.fill(); }
  ctx.restore();
}

function drawWell(ctx, t) {
  ctx.save();
  ctx.translate(WELL.x, WELL.y);
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath(); ctx.arc(0, 0, WELL.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a7cc0';
  ctx.beginPath(); ctx.arc(0, 0, WELL.r - 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-8, -8, 10, 5, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-WELL.r - 4, -WELL.r - 26, 6, 30);
  ctx.fillRect(WELL.r - 2, -WELL.r - 26, 6, 30);
  ctx.fillStyle = '#b3543a';
  ctx.beginPath(); ctx.moveTo(-WELL.r - 10, -WELL.r - 22); ctx.lineTo(WELL.r + 10, -WELL.r - 22); ctx.lineTo(0, -WELL.r - 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', 0, WELL.r + 18);
  ctx.font = '11px sans-serif';
  ctx.fillText('refill: press R', 0, WELL.r + 32);
  ctx.restore();
}

function drawMarket(ctx, t) {
  ctx.save();
  ctx.translate(MARKET.x, MARKET.y);
  ctx.fillStyle = '#a8642f';
  roundRect(ctx, -44, -26, 88, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.moveTo(-50, -26); ctx.lineTo(50, -26); ctx.lineTo(44, -44); ctx.lineTo(-44, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3543a';
  for (let i = -3; i <= 3; i += 2) ctx.fillRect(i * 13 - 6, -44, 13, 18);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', 0, -6);
  ctx.font = '11px sans-serif';
  ctx.fillText('seeds 1–5 · click to buy', 0, 10);
  ctx.fillStyle = '#e14b6a';
  ctx.beginPath(); ctx.arc(-28, 14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ef8f2a';
  ctx.beginPath(); ctx.arc(28, 14, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x0 = 330;
  const y0 = 8;
  const cellW = 15;
  const cellH = 15;
  const gap = 3;
  const seasonW = DAYS_PER_SEASON * (cellW + gap) + 8;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x0 - 8, y0 - 2, seasonW * 4 + 24, 50, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("SEASON'S CALENDAR", x0, y0 + 11);
  SEASONS.forEach((season, s) => {
    const sx = x0 + s * (seasonW + 6);
    ctx.fillStyle = s === state.season ? '#ffffff' : 'rgba(255,255,255,0.75)';
    ctx.font = `bold 11px sans-serif`;
    ctx.fillText(season.short, sx + 4, y0 + 26);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const cx = sx + 34 + d * (cellW + gap);
      const cy = y0 + 16;
      const isCurrent = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isCurrent ? '#ffd640' : isPast ? season.color : 'rgba(255,255,255,0.28)';
      roundRect(ctx, cx, cy, cellW, cellH, 3);
      ctx.fill();
      if (isCurrent) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    // Season goal ticks.
    ctx.fillStyle = s === state.season
      ? (seasonGoalMet(state) ? '#8fce62' : '#ffd640')
      : (state.seasonComplete[s] ? '#8fce62' : 'rgba(255,255,255,0.5)');
    ctx.font = '10px sans-serif';
    ctx.fillText(
      s === state.season
        ? `goal ${state.earnedSeason}/${season.goal}c`
        : (state.seasonComplete[s] ? 'goal met ✓' : `goal ${season.goal}c`),
      sx + 4, y0 + 45,
    );
  });
  ctx.restore();
}

function drawSeedPanel(ctx, state, mouse) {
  const x = PANEL_X;
  let y = 76;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  roundRect(ctx, x, y, PANEL_W, 300, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED INVENTORY', x + 12, y + 22);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255,248,230,0.75)';
  ctx.fillText('press 1–5 to pick a seed', x + 12, y + 38);
  y += 48;
  CROPS.forEach((crop, i) => {
    const have = state.seeds[crop.id] ?? 0;
    const selected = state.selectedSeed === crop.id;
    const rowH = 44;
    if (selected) {
      ctx.fillStyle = 'rgba(255, 214, 64, 0.28)';
      roundRect(ctx, x + 6, y, PANEL_W - 12, rowH, 7);
      ctx.fill();
      ctx.strokeStyle = '#ffd640';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 24, y + 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${i + 1} ${crop.name}`, x + 38, y + 16);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = 'rgba(255,248,230,0.8)';
    const bonus = SEASONS[crop.season].short;
    ctx.fillText(`${crop.days}d · ${crop.cost}c · sells ${crop.sell}c${crop.season === state.season ? ' ×2 NOW' : ` ×2 in ${bonus}`}`, x + 38, y + 32);
    ctx.fillStyle = have > 0 ? '#ffd640' : '#e05a4e';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${have}`, x + PANEL_W - 12, y + 24);
    ctx.textAlign = 'left';
    y += rowH + 4;
  });
  ctx.restore();
  return y;
}

function drawHarvestPanel(ctx, state, yTop) {
  const x = PANEL_X;
  const y = yTop + 12;
  const h = 248;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  roundRect(ctx, x, y, PANEL_W, h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HARVEST BASKET', x + 12, y + 22);
  let yy = y + 46;
  ctx.font = '13px sans-serif';
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] ?? 0;
    if (n === 0) continue;
    any = true;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 22, yy - 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.fillText(`${crop.name}`, x + 36, yy);
    ctx.textAlign = 'right';
    ctx.fillText(`×${n}`, x + PANEL_W - 12, yy);
    ctx.textAlign = 'left';
    yy += 22;
  }
  if (!any) {
    ctx.fillStyle = 'rgba(255,248,230,0.7)';
    ctx.font = '12px sans-serif';
    ctx.fillText('Nothing harvested yet.', x + 12, yy);
    ctx.fillText('Ready crops glow gold.', x + 12, yy + 18);
    yy += 40;
  }
  yy += 10;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 12, yy); ctx.lineTo(x + PANEL_W - 12, yy); ctx.stroke();
  yy += 24;
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Harvested: ${state.harvestedTotal}`, x + 12, yy);
  yy += 22;
  ctx.fillStyle = '#fff8e6';
  ctx.fillText(`Earned this year: ${state.earnedTotal}c`, x + 12, yy);
  yy += 22;
  ctx.fillStyle = '#6db3ff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`Watering can: ${state.canWater}/${state.canMax}`, x + 12, yy);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 40, 20, 0.92)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("TILLER'S YEAR", 16, 28);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = 'rgba(255,248,230,0.8)';
  ctx.fillText('a four-season garden', 16, 48);
  drawCalendar(ctx, state);
  // Coins + day, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`◉ ${state.coins} coins`, VIEW.width - 16, 28);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 14px sans-serif';
  const season = SEASONS[state.season];
  const weatherIcon = state.weather === 'rain' ? '🌧' : state.weather === 'cloudy' ? '☁' : '☀';
  ctx.fillText(`${season.name} · Day ${Math.min(state.day, YEAR_DAYS)}/${YEAR_DAYS} · ${weatherIcon} ${state.weather}`, VIEW.width - 16, 50);
  ctx.restore();
}

function drawBottomBar(ctx, state) {
  ctx.save();
  const y = 640;
  ctx.fillStyle = 'rgba(20, 40, 20, 0.92)';
  ctx.fillRect(0, y, VIEW.width, 80);
  // Day progress.
  const frac = state.dayTime / DAY_SECONDS;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 228, y + 12, 700, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd640';
  roundRect(ctx, 228, y + 12, 700 * frac, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${Math.min(state.day, YEAR_DAYS)} — ${Math.ceil(DAY_SECONDS - state.dayTime)}s left (N ends the day)`, 228, y + 38);
  ctx.fillStyle = state.messageTime > 0 ? '#ffd640' : 'rgba(255,248,230,0.75)';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(state.message || 'Plant seeds, keep the soil wet, harvest when gold.', 228, y + 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,248,230,0.75)';
  ctx.font = '12px sans-serif';
  ctx.fillText('WASD / click move · Space act · E water · H harvest · N end day · P pause · M mute', VIEW.width - 16, y + 38);
  ctx.fillText('Buy seeds: click a row in the seed list, or press 1–5 then click the market', VIEW.width - 16, y + 58);
  ctx.restore();
}

function drawRain(ctx, state) {
  if (state.weather !== 'rain') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(150, 200, 255, 0.5)';
  ctx.lineWidth = 2;
  for (const drop of state.rainDrops) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + drop.len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTitle(ctx, state, best, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 30, 15, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText("TILLER'S YEAR", VIEW.width / 2, 190);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '22px sans-serif';
  ctx.fillText('A four-season garden — plant, water, harvest, sell.', VIEW.width / 2, 232);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,248,230,0.9)';
  const lines = [
    '12 beds · 5 crops on different schedules · soil that stays wet between days',
    'Each crop pays double in its favourite season — plant now, or wait for the season?',
    'Rain waters everything for free. A dry mature plant withers — harvest in time.',
    'Finish all 4 seasons (28 days) and beat the season coin goals.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 286 + i * 26));
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 20px sans-serif';
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE or click to start', VIEW.width / 2, 440);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,248,230,0.85)';
  ctx.font = '15px sans-serif';
  ctx.fillText('Move: WASD / arrows / mouse click   ·   Plant & water & harvest: click a bed', VIEW.width / 2, 480);
  ctx.fillText('Seeds: 1–5   ·   Water: E   ·   Harvest: H   ·   End day: N   ·   Refill can: R at the well', VIEW.width / 2, 504);
  if (best > 0) {
    ctx.fillStyle = '#8fce62';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(`Best year so far: ${best} coins`, VIEW.width / 2, 544);
  }
  ctx.restore();
}

function drawOver(ctx, state, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 30, 15, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('THE YEAR IS DONE', VIEW.width / 2, 180);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '24px sans-serif';
  ctx.fillText(`Final score: ${state.earnedTotal} coins from ${state.harvestedTotal} harvests`, VIEW.width / 2, 232);
  const goals = state.seasonComplete.filter(Boolean).length;
  ctx.font = '18px sans-serif';
  ctx.fillText(`Season goals met: ${goals} of 4 · Planted ${state.stats.planted} · Watered ${state.stats.watered} · Rainy days ${state.stats.rained}`, VIEW.width / 2, 272);
  ctx.fillStyle = '#8fce62';
  ctx.font = 'bold 20px sans-serif';
  const verdict = state.earnedTotal >= 300
    ? 'A master gardener — the market knows your name.'
    : state.earnedTotal >= 150
      ? 'A fine year — the beds gave plenty.'
      : 'A quiet year — the soil will be kinder next spring.';
  ctx.fillText(verdict, VIEW.width / 2, 316);
  if (state.earnedTotal >= best && state.earnedTotal > 0) {
    ctx.fillStyle = '#ffd640';
    ctx.fillText('★ New best year! ★', VIEW.width / 2, 352);
  } else if (best > 0) {
    ctx.fillStyle = 'rgba(255,248,230,0.85)';
    ctx.fillText(`Best year: ${best} coins`, VIEW.width / 2, 352);
  }
  ctx.fillStyle = '#ffd640';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press SPACE to garden another year', VIEW.width / 2, 420);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function drawBackground(state, t) {
    const season = SEASONS[state.season];
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, season.sky);
    grad.addColorStop(1, '#8fce62');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Grass tufts and flowers around the garden.
    ctx.fillStyle = 'rgba(46, 107, 79, 0.5)';
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 173) % 1240) + 20;
      const y = 700 - ((i * 37) % 40);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 10); ctx.lineTo(x + 4, y - 10);
      ctx.closePath(); ctx.fill();
    }
  }

  return {
    draw(state, screen, gardener, best, t, hoverBed) {
      drawBackground(state, t);
      drawTopBar(ctx, state);
      const panelBottom = drawSeedPanel(ctx, state);
      drawHarvestPanel(ctx, state, panelBottom);
      for (const bed of state.beds) drawBed(ctx, bed, t, bed === hoverBed);
      drawWell(ctx, t);
      drawMarket(ctx, t);
      if (gardener) {
        drawGardener(ctx, gardener.x, gardener.y, gardener.facing, gardener.walking, gardener.watering, t, state.canWater, state.canMax);
      }
      drawRain(ctx, state);
      drawBottomBar(ctx, state);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, best, t);
      if (screen === SCREEN_PAUSED) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 30, 15, 0.6)';
        ctx.fillRect(0, 0, VIEW.width, VIEW.height);
        ctx.fillStyle = '#fff8e6';
        ctx.font = 'bold 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', VIEW.width / 2, 340);
        ctx.font = '18px sans-serif';
        ctx.fillText('Press P to keep gardening', VIEW.width / 2, 380);
        ctx.restore();
      }
      if (screen === SCREEN_OVER) drawOver(ctx, state, best);
    },
  };
}
