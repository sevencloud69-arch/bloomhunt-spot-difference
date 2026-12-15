// Land scenes: the dawn greenhouse and the alpine station.
// Each painter draws the same picture twice; `alt` is the set of difference
// ids active in the right-hand panel, so a difference is one conditional.

import {
  butterfly, circle, cloud, curve, ellipse, flower, label, leaf, pineTree,
  polygon, pottedPlant, rect, ring, roundRect, scatter, sky, softShadow,
  sparkle, strokePath, triangle, vignette,
} from './primitives.js';

function greenhouseGlass(ctx) {
  // Deep garden green outside the glass, so the arch sits in a place.
  sky(ctx, [[0, '#274e3d'], [1, '#17382a']]);
  scatter(ctx, 12, 36, { x: 6, y: 20, w: 588, h: 580 }, (x, y, r) => {
    leaf(ctx, x, y, 26 + r * 22, r * 6.28, r > 0.5 ? 'rgba(87,167,115,0.35)' : 'rgba(47,125,79,0.4)');
  });
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(38, 620);
  ctx.lineTo(38, 240);
  ctx.quadraticCurveTo(38, 34, 300, 30);
  ctx.quadraticCurveTo(562, 34, 562, 240);
  ctx.lineTo(562, 620);
  ctx.closePath();
  ctx.clip();
  sky(ctx, [[0, '#ffe3b3'], [0.45, '#cdeac0'], [1, '#8fce9b']]);
  ellipse(ctx, 110, 470, 260, 120, '#79bd83');
  ellipse(ctx, 510, 490, 280, 130, '#68ad76');
  cloud(ctx, 430, 96, 0.8, 'rgba(255,252,240,0.9)');
  cloud(ctx, 210, 150, 0.55, 'rgba(255,252,240,0.75)');
  scatter(ctx, 41, 26, { x: 50, y: 60, w: 500, h: 300 }, (x, y, r) => {
    if (r > 0.55) sparkle(ctx, x, y, 5 + r * 5, 'rgba(255,244,190,0.8)');
  });
  ctx.restore();
  // Glass ribs over the view.
  ctx.strokeStyle = 'rgba(46,94,74,0.55)';
  ctx.lineWidth = 7;
  for (const x of [38, 150, 300, 450, 562]) {
    ctx.beginPath();
    ctx.moveTo(x, 620);
    ctx.lineTo(x, x === 300 ? 32 : 120);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(38, 250);
  ctx.quadraticCurveTo(300, 120, 562, 250);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, 620);
  ctx.lineTo(38, 240);
  ctx.quadraticCurveTo(38, 34, 300, 30);
  ctx.quadraticCurveTo(562, 34, 562, 240);
  ctx.lineTo(562, 620);
  ctx.strokeStyle = '#2e5e4a';
  ctx.lineWidth = 10;
  ctx.stroke();
}

function greenhouseSun(ctx, alt) {
  const rays = alt.has('sun-ray') ? 7 : 8;
  for (let i = 0; i < rays; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.2;
    strokePath(ctx, [
      [104 + Math.cos(angle) * 48, 118 + Math.sin(angle) * 48],
      [104 + Math.cos(angle) * 66, 118 + Math.sin(angle) * 66],
    ], '#f4a259', 7);
  }
  circle(ctx, 104, 118, 42, '#ffd166');
  circle(ctx, 104, 118, 34, '#ffe29a');
  circle(ctx, 90, 112, 4, '#8a5a2b');
  circle(ctx, 118, 112, 4, '#8a5a2b');
  curve(ctx, 90, 126, 104, 138, 118, 126, '#8a5a2b', 4);
  ellipse(ctx, 80, 126, 8, 5, 'rgba(244,130,110,0.65)');
  ellipse(ctx, 128, 126, 8, 5, 'rgba(244,130,110,0.65)');
}

function hangingBasket(ctx, x, y, alt) {
  strokePath(ctx, [[x, 44], [x - 34, y], [x + 34, y], [x, 44]], '#5b4636', 3);
  for (let i = 0; i < 9; i += 1) {
    leaf(ctx, x - 40 + i * 10, y + 4, 34, Math.PI / 2 + (i - 4) * 0.22, i % 2 ? '#3f8f5f' : '#57a773');
  }
  const blooms = alt.has('basket-bloom') ? 2 : 3;
  flower(ctx, x - 30, y - 8, 14, '#ef6f9c', '#fff3b0');
  flower(ctx, x + 30, y - 8, 14, '#ef6f9c', '#fff3b0');
  if (blooms === 3) flower(ctx, x, y - 22, 16, '#ff8fab', '#fff3b0');
  polygon(ctx, [[x - 44, y], [x + 44, y], [x + 30, y + 34], [x - 30, y + 34]], '#b56545');
  rect(ctx, x - 48, y - 8, 96, 12, '#9c4f35');
}

function shelfOfPots(ctx, y, seed) {
  rect(ctx, 58, y + 38, 210, 10, '#7a4b32');
  const pots = ['#e07a5f', '#3d8bfd', '#f2cc8f', '#81b29a'];
  const blooms = ['#ef6f9c', '#ffd166', '#c77dff', '#ff8fab'];
  for (let i = 0; i < 4; i += 1) {
    pottedPlant(ctx, 88 + i * 52, y + 34, 0.52, pots[(i + seed) % 4], '#3f8f5f', blooms[(i + seed) % 4], 2);
  }
}

function sleepingCat(ctx, x, y, alt) {
  softShadow(ctx, x, y + 26, 74, 14);
  ellipse(ctx, x, y, 62, 34, '#f4a259');
  circle(ctx, x - 52, y - 12, 28, '#f4a259');
  triangle(ctx, x - 74, y - 30, x - 58, y - 52, x - 44, y - 30, alt.has('cat-ear') ? '#6d597a' : '#f4a259');
  triangle(ctx, x - 44, y - 34, x - 30, y - 54, x - 20, y - 30, '#f4a259');
  curve(ctx, x - 66, y - 12, x - 58, y - 6, x - 50, y - 12, '#5b3a29', 3);
  curve(ctx, x - 38, y - 12, x - 30, y - 6, x - 22, y - 12, '#5b3a29', 3);
  ellipse(ctx, x - 46, y + 2, 6, 4, '#e07a8b');
  for (const dx of [-8, 14, 36]) curve(ctx, x + dx, y - 28, x + dx + 8, y, x + dx, y + 26, '#d97b3f', 6);
  curve(ctx, x + 58, y + 14, x + 92, y + 2, x + 84, y - 24, '#f4a259', 13);
  label(ctx, 'z', x - 88, y - 52, 26, '#5b6b8c');
  label(ctx, 'z', x - 104, y - 76, 18, '#5b6b8c');
}

function wateringCan(ctx, x, y, alt) {
  const body = alt.has('can-color') ? '#8e6cc8' : '#ef476f';
  softShadow(ctx, x, y + 42, 58, 10);
  polygon(ctx, [[x - 34, y - 28], [x + 30, y - 28], [x + 38, y + 38], [x - 28, y + 38]], body);
  ellipse(ctx, x - 2, y - 30, 34, 10, body);
  polygon(ctx, [[x + 28, y - 6], [x + 78, y - 42], [x + 88, y - 30], [x + 36, y + 16]], body);
  ellipse(ctx, x + 84, y - 38, 13, 8, '#5b4636', -0.7);
  curve(ctx, x - 34, y - 18, x - 74, y - 6, x - 34, y + 26, body, 11);
  flower(ctx, x - 2, y + 4, 15, '#ffffff', '#ffd166', 5);
  scatter(ctx, 7, 7, { x: x + 78, y: y - 22, w: 26, h: 40 }, (dx, dy) => {
    ellipse(ctx, dx, dy, 3, 6, 'rgba(80,160,230,0.85)');
  });
}

export function paintGreenhouse(ctx, alt, t) {
  greenhouseGlass(ctx);
  greenhouseSun(ctx, alt);
  hangingBasket(ctx, 302, 132, alt);
  hangingBasket(ctx, 478, 196, new Set());
  shelfOfPots(ctx, 300, 0);
  shelfOfPots(ctx, 392, 2);
  // Stone floor with a rug of fallen petals.
  rect(ctx, 0, 520, 600, 100, '#c9a87c');
  for (let i = 0; i < 6; i += 1) rect(ctx, i * 100, 520, 4, 100, '#b08d5f');
  rect(ctx, 0, 568, 600, 4, '#b08d5f');
  scatter(ctx, 99, 34, { x: 30, y: 528, w: 540, h: 80 }, (x, y, r) => {
    ellipse(ctx, x, y, 7, 4, r > 0.5 ? 'rgba(239,111,156,0.55)' : 'rgba(255,209,102,0.55)', r * 3);
  });
  pottedPlant(ctx, 118, 516, 1.25, '#b56545', '#2f7d4f', '#ef6f9c', 4);
  pottedPlant(ctx, 540, 528, 1.0, '#3d8bfd', '#3f8f5f', '#ffd166', 3);
  // Potting bench, seed packets and a teapot.
  rect(ctx, 252, 470, 230, 14, '#7a4b32');
  rect(ctx, 268, 484, 12, 58, '#5f3a27');
  rect(ctx, 452, 484, 12, 58, '#5f3a27');
  for (let i = 0; i < 3; i += 1) {
    roundRect(ctx, 282 + i * 44, 424, 34, 46, 4, ['#ffd166', '#8ecae6', '#ffb4a2'][i]);
    flower(ctx, 299 + i * 44, 442, 10, ['#ef476f', '#4361ee', '#e07a5f'][i], '#ffffff', 5);
  }
  ellipse(ctx, 438, 448, 30, 24, '#6d597a');
  curve(ctx, 464, 442, 492, 436, 486, 458, '#6d597a', 8);
  circle(ctx, 438, 422, 7, '#4a3a57');
  sleepingCat(ctx, 348, 566, alt);
  wateringCan(ctx, 492, 548, alt);
  butterfly(ctx, 452, 150 + Math.sin(t * 2) * 6, 1.05,
    alt.has('butterfly-color') ? '#2ec4b6' : '#9b5de5', '#ffe29a', t * 9);
  butterfly(ctx, 196, 222 + Math.cos(t * 1.7) * 5, 0.8, '#f15bb5', '#ffffff', t * 8 + 2);
  // String lights under the arch.
  curve(ctx, 60, 210, 300, 300, 540, 210, 'rgba(91,70,54,0.7)', 3);
  for (let i = 0; i <= 10; i += 1) {
    const x = 60 + i * 48;
    const y = 210 + Math.sin((i / 10) * Math.PI) * 46;
    circle(ctx, x, y + 10, 7, i % 2 ? '#ffd166' : '#ff8fab');
    circle(ctx, x, y + 10, 13, 'rgba(255,209,102,0.22)');
  }
  vignette(ctx, 0.12);
}

function alpineMountains(ctx) {
  sky(ctx, [[0, '#a8dadc'], [0.55, '#e8f4f8'], [1, '#ffffff']]);
  circle(ctx, 516, 84, 34, '#fff3b0');
  cloud(ctx, 130, 84, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, 356, 60, 0.65, 'rgba(255,255,255,0.9)');
  polygon(ctx, [[-20, 330], [130, 120], [280, 330]], '#7d8ca3');
  polygon(ctx, [[88, 196], [130, 120], [174, 198], [146, 178], [128, 202], [108, 180]], '#ffffff');
  polygon(ctx, [[190, 340], [360, 92], [530, 340]], '#64748f');
  polygon(ctx, [[306, 176], [360, 92], [416, 178], [384, 152], [360, 184], [334, 154]], '#ffffff');
  polygon(ctx, [[420, 330], [540, 170], [640, 330]], '#7d8ca3');
  polygon(ctx, [[506, 222], [540, 170], [576, 224], [552, 206], [538, 228], [522, 208]], '#ffffff');
  rect(ctx, 0, 330, 600, 290, '#eef6fb');
  ellipse(ctx, 120, 392, 240, 52, '#ffffff');
  ellipse(ctx, 500, 402, 240, 56, '#f7fbfd');
}

function stationHouse(ctx, alt) {
  softShadow(ctx, 168, 452, 140, 16);
  rect(ctx, 62, 330, 212, 118, '#f2e3c9');
  polygon(ctx, [[44, 336], [168, 262], [292, 336]], '#8d4b3a');
  polygon(ctx, [[44, 336], [168, 262], [292, 336], [272, 336], [168, 278], [64, 336]], '#ffffff');
  rect(ctx, 224, 282, 26, 52, '#9c6644');
  ellipse(ctx, 238, 268, 13, 9, 'rgba(255,255,255,0.9)');
  ellipse(ctx, 252, 248, 17, 12, 'rgba(255,255,255,0.8)');
  // Clock whose hands are one of the differences.
  circle(ctx, 168, 344, 27, '#ffffff');
  ring(ctx, 168, 344, 27, '#5b3a29', 5);
  const hourAngle = alt.has('clock-time') ? -0.6 : 2.4;
  strokePath(ctx, [[168, 344], [168 + Math.cos(hourAngle) * 15, 344 + Math.sin(hourAngle) * 15]], '#333333', 5);
  strokePath(ctx, [[168, 344], [168, 326]], '#333333', 4);
  circle(ctx, 168, 344, 4, '#333333');
  // Windows, one of which goes dark in the twin.
  for (const [i, x] of [88, 128, 196, 236].entries()) {
    const dark = alt.has('window-dark') && i === 2;
    roundRect(ctx, x - 15, 386, 30, 40, 5, dark ? '#40506b' : '#ffd166');
    rect(ctx, x - 2, 386, 4, 40, '#8d6e63');
    rect(ctx, x - 15, 404, 30, 4, '#8d6e63');
  }
  roundRect(ctx, 150, 392, 36, 56, 6, '#6d4c41');
  circle(ctx, 178, 422, 4, '#ffd166');
  roundRect(ctx, 84, 288, 168, 30, 8, '#355070');
  label(ctx, alt.has('sign-letter') ? 'ALPIN' : 'ALPINE', 168, 304, 22, '#ffffff');
}

function alpineTrain(ctx, alt, t) {
  // Track and sleepers.
  rect(ctx, 0, 536, 600, 10, '#6c757d');
  rect(ctx, 0, 562, 600, 10, '#6c757d');
  for (let x = 8; x < 600; x += 42) rect(ctx, x, 532, 22, 44, '#8d6e63');
  const bob = Math.sin(t * 7) * 1.2;
  ctx.save();
  ctx.translate(0, bob);
  // Locomotive.
  softShadow(ctx, 392, 548, 190, 14);
  roundRect(ctx, 300, 446, 150, 74, 14, '#c44536');
  roundRect(ctx, 404, 402, 66, 118, 12, '#a63d2f');
  roundRect(ctx, 416, 416, 42, 38, 6, '#bde0fe');
  rect(ctx, 322, 402, 26, 48, '#495057');
  ellipse(ctx, 335, 398, 20, 8, '#343a40');
  const puffs = alt.has('steam-puff') ? 2 : 3;
  ellipse(ctx, 332, 368, 19, 13, 'rgba(255,255,255,0.95)');
  ellipse(ctx, 314, 342, 24, 16, 'rgba(255,255,255,0.9)');
  if (puffs === 3) ellipse(ctx, 288, 314, 30, 19, 'rgba(255,255,255,0.82)');
  circle(ctx, 314, 470, 13, '#ffe29a');
  polygon(ctx, [[296, 520], [252, 548], [300, 548]], '#772e25');
  // Carriage with a stripe that changes colour.
  roundRect(ctx, 478, 430, 122, 90, 12, '#2a7f8f');
  rect(ctx, 478, 478, 122, 16, alt.has('carriage-stripe') ? '#ffd166' : '#ef476f');
  for (let i = 0; i < 3; i += 1) roundRect(ctx, 490 + i * 38, 444, 28, 30, 5, '#caf0f8');
  for (const x of [338, 404, 448, 512, 566]) {
    circle(ctx, x, 532, 24, '#343a40');
    circle(ctx, x, 532, 10, '#adb5bd');
  }
  ctx.restore();
}

export function paintAlpine(ctx, alt, t) {
  alpineMountains(ctx);
  pineTree(ctx, 36, 470, 1.05, '#2d6a4f', '#40916c');
  pineTree(ctx, 566, 452, 0.9, '#2d6a4f', '#40916c');
  if (!alt.has('pine-missing')) pineTree(ctx, 316, 462, 0.78, '#2d6a4f', '#52b788');
  scatter(ctx, 123, 40, { x: 10, y: 350, w: 580, h: 250 }, (x, y, r) => {
    circle(ctx, x, y, 2 + r * 3, 'rgba(255,255,255,0.9)');
  });
  stationHouse(ctx, alt);
  // Platform, lamp, signal and luggage.
  rect(ctx, 0, 448, 600, 16, '#b8c4ce');
  strokePath(ctx, [[300, 448], [300, 372]], '#343a40', 6);
  circle(ctx, 300, 362, 14, alt.has('lamp-off') ? '#8d99ae' : '#ffe29a');
  if (!alt.has('lamp-off')) circle(ctx, 300, 362, 26, 'rgba(255,226,154,0.35)');
  strokePath(ctx, [[96, 536], [96, 452]], '#343a40', 6);
  roundRect(ctx, 80, 416, 32, 46, 8, '#212529');
  circle(ctx, 96, 430, 8, alt.has('signal-light') ? '#2ec4b6' : '#ef476f');
  circle(ctx, 96, 450, 8, alt.has('signal-light') ? '#495057' : '#495057');
  roundRect(ctx, 196, 492, 54, 40, 7, '#e07a5f');
  rect(ctx, 218, 492, 8, 40, '#9c4f35');
  if (!alt.has('suitcase-missing')) {
    roundRect(ctx, 258, 500, 46, 32, 7, '#3d8bfd');
    rect(ctx, 277, 500, 7, 32, '#274c77');
  }
  alpineTrain(ctx, alt, t);
  // A snowman waving at the train.
  circle(ctx, 140, 556, 30, '#ffffff');
  circle(ctx, 140, 512, 21, '#ffffff');
  circle(ctx, 133, 508, 3, '#333333');
  circle(ctx, 147, 508, 3, '#333333');
  triangle(ctx, 140, 514, 140, 520, 162, 517, '#f4842c');
  strokePath(ctx, [[122, 522], [94, 500]], '#7a4b32', 5);
  strokePath(ctx, [[158, 522], [188, 496]], '#7a4b32', 5);
  rect(ctx, 124, 484, 32, 8, '#355070');
  rect(ctx, 130, 462, 20, 24, '#355070');
  vignette(ctx, 0.1);
}
