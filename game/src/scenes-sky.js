// Sky scenes: the night observatory and the kite festival at dusk.
// Each painter draws the same picture twice; `alt` is the set of difference
// ids active in the right-hand panel, so a difference is one conditional.

import {
  circle, cloud, curve, ellipse, flower, label, leaf, polygon, rect, ring, roundRect,
  scatter, sky, softShadow, sparkle, star, strokePath, triangle, vignette,
} from './primitives.js';

function nightSky(ctx, alt, t) {
  sky(ctx, [[0, '#141b3d'], [0.55, '#2b2d5c'], [1, '#4a3a6e']]);
  scatter(ctx, 2024, 110, { x: 8, y: 10, w: 584, h: 420 }, (x, y, r, i) => {
    const twinkle = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    if (r > 0.82) sparkle(ctx, x, y, 6 + r * 6, `rgba(255,244,200,${twinkle})`);
    else circle(ctx, x, y, 1.4 + r * 2, `rgba(255,255,255,${0.45 + twinkle * 0.5})`);
  });
  // A named constellation; one of its stars is gone in the twin.
  const constellation = [[356, 96], [404, 140], [452, 118], [496, 168], [540, 140]];
  for (let i = 0; i < constellation.length - 1; i += 1) {
    strokePath(ctx, [constellation[i], constellation[i + 1]], 'rgba(190,210,255,0.55)', 2);
  }
  constellation.forEach(([x, y], i) => {
    if (alt.has('constellation-star') && i === 2) return;
    sparkle(ctx, x, y, 13, '#fff3b0');
  });
  // Moon, full in one panel and crescent in the other.
  circle(ctx, 104, 108, 46, '#fdf6d8');
  circle(ctx, 88, 94, 9, '#eadfae');
  circle(ctx, 120, 126, 7, '#eadfae');
  circle(ctx, 112, 88, 5, '#eadfae');
  if (alt.has('moon-phase')) circle(ctx, 132, 92, 42, '#1d2148');
  circle(ctx, 104, 108, 62, 'rgba(253,246,216,0.14)');
  // Ringed planet and a small red one.
  circle(ctx, 238, 150, 30, '#e8b07d');
  ellipse(ctx, 238, 150, 58, 15, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(238, 150);
  ctx.rotate(-0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 15, 0, 0, Math.PI * 2);
  ctx.strokeStyle = alt.has('planet-ring') ? '#8ecae6' : '#f4d8a8';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.restore();
  circle(ctx, 238, 150, 30, '#e8b07d');
  ellipse(ctx, 238, 140, 30, 8, '#d99a63');
  ellipse(ctx, 238, 162, 28, 7, '#c9854f');
  circle(ctx, 548, 262, 17, '#e07a5f');
  ellipse(ctx, 548, 262, 17, 5, '#c45f43');
  // Comet with a tail that changes colour.
  const tail = alt.has('comet-tail') ? 'rgba(255,183,220,0.75)' : 'rgba(160,230,255,0.75)';
  polygon(ctx, [[430, 300], [322, 356], [356, 372], [442, 322]], tail);
  polygon(ctx, [[434, 306], [352, 344], [374, 356], [444, 320]], 'rgba(255,255,255,0.65)');
  circle(ctx, 442, 310, 15, '#ffffff');
  circle(ctx, 442, 310, 24, 'rgba(200,240,255,0.35)');
}

function observatoryDome(ctx, alt) {
  softShadow(ctx, 270, 588, 220, 20, 0.3);
  rect(ctx, 96, 452, 348, 138, '#e8ddcb');
  rect(ctx, 96, 452, 348, 16, '#cbb99b');
  for (let i = 0; i < 5; i += 1) rect(ctx, 96, 492 + i * 22, 348, 3, 'rgba(160,140,110,0.4)');
  // The dome, slit open, telescope poking out.
  ctx.beginPath();
  ctx.arc(270, 452, 168, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#7d8ca3';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(270, 452, 168, Math.PI, 0);
  ctx.strokeStyle = '#5d6b82';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (const dx of [-110, -56, 56, 110]) {
    curve(ctx, 270 + dx, 452, 270 + dx * 0.92, 356, 270 + dx * 0.4, 300, 'rgba(70,84,108,0.55)', 4);
  }
  polygon(ctx, [[238, 452], [262, 292], [316, 292], [330, 452]], '#232946');
  ctx.save();
  ctx.translate(292, 386);
  ctx.rotate(-0.72);
  roundRect(ctx, -17, -150, 34, 150, 12, '#c44536');
  roundRect(ctx, -21, -164, 42, 30, 9, '#772e25');
  circle(ctx, 0, -150, 12, '#bde0fe');
  rect(ctx, -17, -96, 34, 12, '#ffd166');
  ctx.restore();
  circle(ctx, 292, 396, 20, '#495057');
  strokePath(ctx, [[292, 396], [258, 452]], '#495057', 9);
  strokePath(ctx, [[292, 396], [326, 452]], '#495057', 9);
  // Door, windows and the flag on top.
  roundRect(ctx, 246, 512, 48, 78, 20, '#5b3a29');
  circle(ctx, 284, 552, 5, '#ffd166');
  for (const [i, x] of [140, 196, 348, 404].entries()) {
    const dark = alt.has('observatory-window') && i === 3;
    roundRect(ctx, x - 17, 500, 34, 46, 8, dark ? '#2b3350' : '#ffd166');
    rect(ctx, x - 2, 500, 4, 46, '#8d6e63');
  }
  strokePath(ctx, [[270, 284], [270, 226]], '#d8dee9', 5);
  polygon(ctx, [[270, 226], [318, 238], [270, 252]], alt.has('dome-flag') ? '#2ec4b6' : '#ef476f');
  star(ctx, 288, 239, 8, '#ffffff');
}

function owlOnBranch(ctx, x, y, alt) {
  curve(ctx, x - 76, y + 58, x, y + 44, x + 82, y + 56, '#4a3226', 13);
  leaf(ctx, x - 70, y + 52, 42, 2.7, '#2d6a4f');
  leaf(ctx, x + 66, y + 50, 42, 0.35, '#2d6a4f');
  ellipse(ctx, x, y, 40, 50, '#8d6e63');
  ellipse(ctx, x, y + 14, 28, 34, '#e8ddcb');
  triangle(ctx, x - 36, y - 36, x - 22, y - 62, x - 8, y - 40, '#6d4c41');
  triangle(ctx, x + 36, y - 36, x + 22, y - 62, x + 8, y - 40, '#6d4c41');
  circle(ctx, x - 16, y - 18, 14, '#ffffff');
  circle(ctx, x + 16, y - 18, 14, '#ffffff');
  if (alt.has('owl-eyes')) {
    curve(ctx, x - 26, y - 18, x - 16, y - 10, x - 6, y - 18, '#3e2723', 4);
    curve(ctx, x + 6, y - 18, x + 16, y - 10, x + 26, y - 18, '#3e2723', 4);
  } else {
    circle(ctx, x - 16, y - 18, 7, '#263238');
    circle(ctx, x + 16, y - 18, 7, '#263238');
    circle(ctx, x - 13, y - 21, 2.5, '#ffffff');
    circle(ctx, x + 19, y - 21, 2.5, '#ffffff');
  }
  triangle(ctx, x - 7, y - 2, x + 7, y - 2, x, y + 9, '#f4842c');
  for (const dy of [8, 24, 40]) {
    curve(ctx, x - 18, y + dy, x, y + dy + 9, x + 18, y + dy, 'rgba(141,110,99,0.6)', 4);
  }
  strokePath(ctx, [[x - 14, y + 48], [x - 14, y + 60]], '#f4842c', 5);
  strokePath(ctx, [[x + 14, y + 48], [x + 14, y + 60]], '#f4842c', 5);
}

export function paintObservatory(ctx, alt, t) {
  nightSky(ctx, alt, t);
  ellipse(ctx, 300, 676, 400, 130, '#2e4057');
  ellipse(ctx, 110, 620, 220, 66, '#35495f');
  scatter(ctx, 31, 30, { x: 20, y: 540, w: 560, h: 70 }, (x, y, r) => {
    if (r > 0.45) sparkle(ctx, x, y, 4 + r * 4, 'rgba(255,244,200,0.7)');
  });
  pineSilhouette(ctx, 52, 590, 1.1);
  pineSilhouette(ctx, 556, 596, 0.95);
  observatoryDome(ctx, alt);
  owlOnBranch(ctx, 512, 452, alt);
  // A small astronomer with a star chart and a thermos.
  circle(ctx, 118, 540, 17, '#f2c094');
  triangle(ctx, 96, 528, 140, 528, 118, 498, '#4361ee');
  circle(ctx, 118, 496, 7, '#ffd166');
  roundRect(ctx, 100, 556, 36, 44, 10, '#355070');
  roundRect(ctx, 132, 556, 42, 32, 4, '#fdf6d8');
  sparkle(ctx, 146, 568, 7, '#e8a13a');
  sparkle(ctx, 162, 580, 5, '#4361ee');
  roundRect(ctx, 82, 572, 14, 28, 5, '#ef476f');
  // Path of stepping stones lit by little lamps.
  for (let i = 0; i < 4; i += 1) {
    ellipse(ctx, 270 + (i % 2 ? 16 : -16), 600 + i * 6, 30, 9, '#5d6b82');
  }
  vignette(ctx, 0.18);
}

function pineSilhouette(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rect(ctx, -5, -30, 10, 32, '#1c2b3a');
  triangle(ctx, -42, -24, 42, -24, 0, -96, '#22384c');
  triangle(ctx, -34, -62, 34, -62, 0, -128, '#2a435c');
  triangle(ctx, -25, -96, 25, -96, 0, -156, '#22384c');
  ctx.restore();
}

function kiteShape(ctx, x, y, scale, angle, left, right, tailColor, bows = 4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  polygon(ctx, [[0, -58], [40, -6], [0, 66], [-40, -6]], right);
  polygon(ctx, [[0, -58], [0, 66], [-40, -6]], left);
  strokePath(ctx, [[0, -58], [0, 66]], 'rgba(70,40,30,0.45)', 3);
  strokePath(ctx, [[-40, -6], [40, -6]], 'rgba(70,40,30,0.45)', 3);
  circle(ctx, 0, -6, 7, '#ffffff');
  ctx.restore();
  // Tail of bows trailing below, drawn unrotated so it hangs like string.
  curve(ctx, x, y + 62 * scale, x - 26 * scale, y + 120 * scale, x + 8 * scale, y + 176 * scale,
    'rgba(70,40,30,0.6)', 2.5);
  for (let i = 0; i < bows; i += 1) {
    const bx = x - 14 * scale + Math.sin(i * 1.4) * 14 * scale;
    const by = y + (84 + i * 30) * scale;
    triangle(ctx, bx, by, bx - 15 * scale, by - 8 * scale, bx - 15 * scale, by + 8 * scale, tailColor);
    triangle(ctx, bx, by, bx + 15 * scale, by - 8 * scale, bx + 15 * scale, by + 8 * scale, tailColor);
  }
}

function festivalChild(ctx, x, y, hat, shirt, stringTo) {
  softShadow(ctx, x, y + 64, 34, 8);
  strokePath(ctx, [[x, y + 6], [x - 16, y + 62]], '#355070', 11);
  strokePath(ctx, [[x, y + 6], [x + 18, y + 62]], '#355070', 11);
  roundRect(ctx, x - 19, y - 44, 38, 54, 12, shirt);
  strokePath(ctx, [[x + 14, y - 34], [x + 44, y - 66]], '#f2c094', 10);
  strokePath(ctx, [[x - 14, y - 34], [x - 38, y - 8]], '#f2c094', 10);
  circle(ctx, x, y - 66, 21, '#f2c094');
  ellipse(ctx, x, y - 82, 27, 9, hat);
  ctx.beginPath();
  ctx.arc(x, y - 82, 19, Math.PI, 0);
  ctx.fillStyle = hat;
  ctx.fill();
  circle(ctx, x - 7, y - 66, 3, '#333333');
  circle(ctx, x + 8, y - 66, 3, '#333333');
  curve(ctx, x - 7, y - 56, x, y - 50, x + 8, y - 56, '#8a5a2b', 3);
  if (stringTo) {
    curve(ctx, x + 44, y - 66, (x + stringTo[0]) / 2 + 30, (y + stringTo[1]) / 2,
      stringTo[0], stringTo[1], 'rgba(60,40,40,0.55)', 2);
  }
}

export function paintKiteFestival(ctx, alt, t) {
  sky(ctx, [[0, '#5b4b8a'], [0.42, '#c65d7b'], [0.72, '#f4845f'], [1, '#f7b267']]);
  circle(ctx, 300, 408, 62, '#ffd166');
  circle(ctx, 300, 408, 84, 'rgba(255,209,102,0.28)');
  cloud(ctx, 118, 120, 0.85, 'rgba(255,214,196,0.9)');
  cloud(ctx, 486, 88, 0.7, 'rgba(255,214,196,0.85)');
  if (!alt.has('dusk-cloud')) cloud(ctx, 252, 82, 0.55, 'rgba(255,190,180,0.8)');
  // Birds heading home; one fewer in the twin.
  const birds = alt.has('bird-missing') ? 3 : 4;
  for (let i = 0; i < birds; i += 1) {
    const bx = 118 + i * 56;
    const by = 252 - i * 15 + Math.sin(t * 3 + i) * 3;
    curve(ctx, bx - 16, by, bx - 6, by - 10, bx, by, '#3a2b4a', 4);
    curve(ctx, bx, by, bx + 6, by - 10, bx + 16, by, '#3a2b4a', 4);
  }
  ellipse(ctx, 80, 560, 320, 150, '#5a9367');
  ellipse(ctx, 540, 580, 340, 160, '#4c8159');
  ellipse(ctx, 300, 680, 420, 140, '#6aa873');
  scatter(ctx, 64, 60, { x: 16, y: 470, w: 568, h: 140 }, (x, y, r) => {
    flower(ctx, x, y, 5 + r * 4, r > 0.5 ? '#ffffff' : '#ffd166', '#ef6f9c', 5);
  });
  // Big tree with apples and bunting to a pole.
  curve(ctx, 84, 560, 92, 440, 84, 356, '#5b3a29', 26);
  for (const [x, y, r] of [[84, 300, 86], [30, 348, 58], [140, 344, 62], [84, 238, 56]]) {
    circle(ctx, x, y, r, '#3f7d4e');
  }
  for (const [x, y, r] of [[60, 276, 52], [118, 312, 48], [84, 220, 40]]) {
    circle(ctx, x, y, r, '#57a773');
  }
  const apples = [[52, 300], [104, 262], [132, 330], [70, 356], [112, 382]];
  apples.forEach(([x, y], i) => {
    if (alt.has('tree-apple') && i === 1) return;
    circle(ctx, x, y, 9, '#ef476f');
    leaf(ctx, x + 4, y - 8, 14, -0.6, '#2d6a4f');
  });
  strokePath(ctx, [[548, 560], [548, 356]], '#5b3a29', 9);
  curve(ctx, 150, 330, 350, 410, 548, 362, 'rgba(60,40,40,0.7)', 3);
  const flagColors = ['#ef476f', '#ffd166', '#2ec4b6', '#4361ee', '#ff8fab'];
  for (let i = 0; i < 9; i += 1) {
    const fx = 178 + i * 42;
    const fy = 344 + Math.sin((i / 8) * Math.PI) * 34 - i * 1.5;
    const color = alt.has('bunting-flag') && i === 4 ? '#ffffff' : flagColors[i % flagColors.length];
    triangle(ctx, fx, fy, fx + 30, fy + 3, fx + 15, fy + 34, color);
  }
  // Kites: the hero diamond, a fish kite and a small swallow.
  kiteShape(ctx, 392, 150 + Math.sin(t * 1.3) * 7, 1.05, 0.16,
    alt.has('kite-color') ? '#2ec4b6' : '#ef476f', '#ffd166', '#4361ee',
    alt.has('kite-bows') ? 3 : 4);
  kiteShape(ctx, 168, 118 + Math.cos(t * 1.1) * 6, 0.72, -0.22, '#4361ee', '#4cc9f0', '#ffd166', 3);
  kiteShape(ctx, 522, 222 + Math.sin(t * 1.6 + 2) * 6, 0.58, 0.3, '#ff8fab', '#c77dff', '#ffffff', 3);
  festivalChild(ctx, 330, 512, alt.has('child-hat') ? '#2ec4b6' : '#ffd166', '#ef476f', [392, 216]);
  festivalChild(ctx, 128, 534, '#4361ee', '#ffd166', [168, 164]);
  // Picnic blanket with a cake that loses its cherry in the twin.
  polygon(ctx, [[408, 560], [540, 544], [566, 600], [430, 614]], '#ffffff');
  polygon(ctx, [[408, 560], [474, 552], [486, 606], [430, 614]], '#ef8fab');
  polygon(ctx, [[474, 552], [540, 544], [566, 600], [486, 606]], '#ef8fab');
  roundRect(ctx, 456, 532, 52, 30, 6, '#fff3e0');
  rect(ctx, 456, 532, 52, 11, '#ff8fab');
  if (!alt.has('cake-cherry')) {
    circle(ctx, 482, 524, 9, '#d90429');
    curve(ctx, 482, 516, 490, 504, 498, 502, '#2d6a4f', 3);
  }
  circle(ctx, 528, 576, 15, '#ffd166');
  circle(ctx, 436, 586, 13, '#8ecae6');
  // Little dog watching the kites, spot or no spot.
  ellipse(ctx, 238, 586, 36, 22, '#e8ddcb');
  circle(ctx, 272, 570, 19, '#e8ddcb');
  ellipse(ctx, 262, 556, 9, 16, '#b08968', 0.4);
  if (!alt.has('dog-spot')) ellipse(ctx, 228, 580, 15, 11, '#b08968', 0.4);
  circle(ctx, 278, 566, 3.5, '#333333');
  circle(ctx, 290, 574, 5, '#333333');
  curve(ctx, 204, 578, 186, 560, 192, 542, '#e8ddcb', 9);
  rect(ctx, 222, 600, 9, 20, '#d8c9ae');
  rect(ctx, 254, 600, 9, 20, '#d8c9ae');
  vignette(ctx, 0.12);
}
