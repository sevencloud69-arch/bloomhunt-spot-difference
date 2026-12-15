// Water scenes: the koi pond at noon and the coral reef.
// Each painter draws the same picture twice; `alt` is the set of difference
// ids active in the right-hand panel, so a difference is one conditional.

import {
  circle, curve, ellipse, flower, leaf, polygon, rect, ring, roundRect,
  scatter, sky, softShadow, sparkle, star, strokePath, triangle, vignette,
} from './primitives.js';

function koiFish(ctx, x, y, scale, angle, body, spot, spots = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  polygon(ctx, [[-44, 0], [-72, -24], [-66, 0], [-72, 24]], body);
  ellipse(ctx, 0, 0, 52, 24, body);
  ellipse(ctx, 34, 0, 22, 18, body);
  for (let i = 0; i < spots; i += 1) {
    ellipse(ctx, -24 + i * 26, (i % 2 ? 8 : -8), 13, 9, spot, i * 0.7);
  }
  circle(ctx, 44, -7, 4, '#263238');
  curve(ctx, 52, 4, 46, 10, 38, 8, '#263238', 3);
  ellipse(ctx, 2, -24, 18, 8, body, -0.5);
  ellipse(ctx, 2, 24, 18, 8, body, 0.5);
  ctx.restore();
}

function lilyPad(ctx, x, y, r, bloom) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5);
  ctx.closePath();
  ctx.fillStyle = '#2f9e63';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, 0.5, Math.PI * 2 - 0.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (bloom) flower(ctx, x + r * 0.3, y - r * 0.35, r * 0.42, bloom, '#ffd166', 8);
}

function pondBridge(ctx, alt) {
  ctx.beginPath();
  ctx.moveTo(70, 210);
  ctx.quadraticCurveTo(300, 96, 530, 210);
  ctx.lineTo(530, 238);
  ctx.quadraticCurveTo(300, 130, 70, 238);
  ctx.closePath();
  ctx.fillStyle = '#c44536';
  ctx.fill();
  for (let i = 0; i <= 8; i += 1) {
    const x = 86 + i * 54;
    const y = 196 - Math.sin((i / 8) * Math.PI) * 62;
    rect(ctx, x - 5, y - 42, 10, 48, '#a63d2f');
    circle(ctx, x, y - 46, 8, '#772e25');
  }
  ctx.beginPath();
  ctx.moveTo(70, 168);
  ctx.quadraticCurveTo(300, 62, 530, 168);
  ctx.strokeStyle = '#a63d2f';
  ctx.lineWidth = 9;
  ctx.stroke();
  if (!alt.has('bridge-lantern')) {
    roundRect(ctx, 286, 74, 28, 34, 6, '#ffd166');
    rect(ctx, 282, 66, 36, 9, '#772e25');
    circle(ctx, 300, 91, 22, 'rgba(255,209,102,0.3)');
  }
}

function pondFrog(ctx, x, y) {
  ellipse(ctx, x, y, 30, 22, '#57cc5e');
  circle(ctx, x - 16, y - 20, 11, '#57cc5e');
  circle(ctx, x + 16, y - 20, 11, '#57cc5e');
  circle(ctx, x - 16, y - 21, 6, '#ffffff');
  circle(ctx, x + 16, y - 21, 6, '#ffffff');
  circle(ctx, x - 16, y - 21, 3, '#263238');
  circle(ctx, x + 16, y - 21, 3, '#263238');
  curve(ctx, x - 14, y + 4, x, y + 14, x + 14, y + 4, '#1e6b34', 4);
  ellipse(ctx, x - 14, y + 8, 8, 5, 'rgba(255,150,170,0.8)');
  ellipse(ctx, x + 14, y + 8, 8, 5, 'rgba(255,150,170,0.8)');
}

export function paintKoiPond(ctx, alt, t) {
  sky(ctx, [[0, '#b8e6c9'], [0.4, '#7fd1c0'], [1, '#2a9d8f']]);
  // Bamboo grove behind the pond.
  for (let i = 0; i < 9; i += 1) {
    const x = 26 + i * 68;
    rect(ctx, x, 0, 16, 250, i % 2 ? '#40916c' : '#52b788');
    for (let y = 44; y < 240; y += 52) rect(ctx, x - 2, y, 20, 6, '#2d6a4f');
    leaf(ctx, x + 8, 52 + (i % 3) * 30, 52, -0.5, '#74c69d');
    leaf(ctx, x + 8, 92 + (i % 2) * 36, 46, Math.PI + 0.5, '#95d5b2');
  }
  pondBridge(ctx, alt);
  // The pond itself.
  ellipse(ctx, 300, 430, 292, 196, '#1d7a8c');
  ellipse(ctx, 300, 422, 272, 178, '#219ebc');
  ellipse(ctx, 240, 380, 170, 90, 'rgba(255,255,255,0.14)');
  scatter(ctx, 55, 42, { x: 40, y: 280, w: 520, h: 300 }, (x, y, r) => {
    if (r > 0.6) sparkle(ctx, x, y, 4 + r * 5, 'rgba(255,255,255,0.55)');
  });
  for (const [x, y, r] of [[128, 520, 44], [478, 330, 38], [430, 540, 52]]) {
    ring(ctx, x, y, r + Math.sin(t * 2 + x) * 3, 'rgba(255,255,255,0.4)', 3);
    ring(ctx, x, y, r * 0.62, 'rgba(255,255,255,0.3)', 3);
  }
  if (!alt.has('ripple-ring')) ring(ctx, 478, 330, 58, 'rgba(255,255,255,0.35)', 3);
  koiFish(ctx, 196, 420, 1.05, 0.25, '#ffffff', '#ef476f', alt.has('koi-spot') ? 2 : 3);
  koiFish(ctx, 420, 462, 0.92, alt.has('koi-flip') ? 0.35 : Math.PI - 0.3, '#f4842c', '#ffffff', 3);
  koiFish(ctx, 300, 548, 0.8, -0.15, '#ffd166', '#c44536', 2);
  koiFish(ctx, 118, 330, 0.62, 0.7, '#ffffff', '#4361ee', 2);
  lilyPad(ctx, 452, 392, 46, alt.has('lily-color') ? '#c77dff' : '#ff8fab');
  lilyPad(ctx, 142, 500, 54, '#ffffff');
  lilyPad(ctx, 330, 322, 34, null);
  if (!alt.has('frog-missing')) pondFrog(ctx, 142, 488);
  // Stepping stones and reeds at the near edge.
  for (const [x, y, r] of [[66, 590, 44], [190, 604, 52], [330, 596, 46], [470, 606, 54], [566, 586, 40]]) {
    ellipse(ctx, x, y, r, r * 0.42, '#8d99ae');
    ellipse(ctx, x - 8, y - 6, r * 0.6, r * 0.24, '#aebacb');
  }
  for (const x of [36, 52, 548, 566]) {
    for (let i = 0; i < 4; i += 1) {
      curve(ctx, x + i * 7, 620, x + i * 9 - 8, 520, x + i * 12 - 14, 462 - i * 14, '#2d6a4f', 6);
    }
    ellipse(ctx, x + 8, 470, 7, 22, '#7a4b32');
  }
  // Dragonfly, whose wings change colour in the twin.
  const dx = 500 + Math.sin(t * 1.4) * 10;
  const dy = 238 + Math.cos(t * 1.9) * 7;
  const wing = alt.has('dragonfly-wings') ? 'rgba(255,209,102,0.75)' : 'rgba(190,240,255,0.8)';
  ellipse(ctx, dx - 26, dy - 12, 30, 9, wing, -0.45);
  ellipse(ctx, dx + 26, dy - 12, 30, 9, wing, 0.45);
  ellipse(ctx, dx - 22, dy + 8, 24, 8, wing, 0.4);
  ellipse(ctx, dx + 22, dy + 8, 24, 8, wing, -0.4);
  ellipse(ctx, dx, dy + 16, 6, 34, '#118ab2');
  circle(ctx, dx, dy - 16, 11, '#0b6e8c');
  circle(ctx, dx - 6, dy - 19, 5, '#073b4c');
  circle(ctx, dx + 6, dy - 19, 5, '#073b4c');
  vignette(ctx, 0.1);
}

function reefFish(ctx, x, y, scale, body, stripe, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  polygon(ctx, [[-30, 0], [-52, -20], [-52, 20]], body);
  ellipse(ctx, 0, 0, 38, 22, body);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 22, 0, 0, Math.PI * 2);
  ctx.clip();
  rect(ctx, -8, -24, 13, 48, stripe);
  rect(ctx, 16, -24, 9, 48, stripe);
  ctx.restore();
  circle(ctx, 24, -6, 4.5, '#102a43');
  triangle(ctx, -4, -20, 14, -20, 4, -34, body);
  ctx.restore();
}

function coralBranch(ctx, x, y, scale, color, branches = 5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = 0; i < branches; i += 1) {
    const lean = (i - (branches - 1) / 2) * 22;
    curve(ctx, 0, 0, lean * 0.4, -52, lean, -92 - (i % 2) * 26, color, 13);
    circle(ctx, lean, -94 - (i % 2) * 26, 10, color);
    curve(ctx, lean * 0.5, -48, lean * 0.5 + 20, -66, lean * 0.5 + 30, -86, color, 8);
  }
  ctx.restore();
}

function seaTurtle(ctx, x, y, alt, t) {
  const paddle = Math.sin(t * 2.4) * 0.25;
  ellipse(ctx, x - 58, y + 34, 34, 15, '#57a773', 0.7 + paddle);
  ellipse(ctx, x + 58, y + 34, 34, 15, '#57a773', -0.7 - paddle);
  ellipse(ctx, x - 62, y - 30, 30, 13, '#57a773', -0.6 - paddle);
  ellipse(ctx, x + 62, y - 30, 30, 13, '#57a773', 0.6 + paddle);
  ellipse(ctx, x, y, 76, 56, '#2d6a4f');
  ellipse(ctx, x, y, 62, 44, '#40916c');
  for (const [dx, dy] of [[-34, -18], [0, -26], [34, -18], [-34, 16], [34, 16]]) {
    polygon(ctx, [[dx + x, dy + y - 15], [dx + x + 15, dy + y - 6], [dx + x + 15, dy + y + 10],
      [dx + x, dy + y + 17], [dx + x - 15, dy + y + 10], [dx + x - 15, dy + y - 6]], '#74c69d');
  }
  if (!alt.has('turtle-spot')) {
    polygon(ctx, [[x, y - 2], [x + 17, y + 7], [x + 17, y + 24], [x, y + 31],
      [x - 17, y + 24], [x - 17, y + 7]], '#95d5b2');
  }
  circle(ctx, x + 92, y - 8, 24, '#57a773');
  circle(ctx, x + 100, y - 14, 5, '#102a43');
  curve(ctx, x + 96, y + 4, x + 106, y + 10, x + 114, y + 2, '#1e4d36', 3);
  ellipse(ctx, x + 88, y + 4, 7, 5, 'rgba(255,150,170,0.7)');
}

function octopus(ctx, x, y, alt) {
  const body = alt.has('octopus-color') ? '#c77dff' : '#ff8fab';
  for (let i = 0; i < 6; i += 1) {
    const dx = -52 + i * 21;
    curve(ctx, x + dx, y + 34, x + dx - 12, y + 72, x + dx + (i % 2 ? 14 : -14), y + 92, body, 15);
  }
  ctx.beginPath();
  ctx.arc(x, y + 30, 56, Math.PI, 0);
  ctx.quadraticCurveTo(x + 56, y + 52, x + 30, y + 50);
  ctx.lineTo(x - 30, y + 50);
  ctx.quadraticCurveTo(x - 56, y + 52, x - 56, y + 30);
  ctx.fillStyle = body;
  ctx.fill();
  circle(ctx, x - 20, y + 8, 8, '#ffffff');
  circle(ctx, x + 20, y + 8, 8, '#ffffff');
  circle(ctx, x - 20, y + 9, 4, '#40223a');
  circle(ctx, x + 20, y + 9, 4, '#40223a');
  curve(ctx, x - 12, y + 26, x, y + 36, x + 12, y + 26, '#8a3a5c', 4);
  ellipse(ctx, x - 36, y + 24, 9, 6, 'rgba(255,120,160,0.75)');
  ellipse(ctx, x + 36, y + 24, 9, 6, 'rgba(255,120,160,0.75)');
  flower(ctx, x + 34, y - 34, 13, '#ffd166', '#ef476f', 5);
}

export function paintCoralReef(ctx, alt, t) {
  sky(ctx, [[0, '#48cae4'], [0.55, '#0077b6'], [1, '#023e8a']]);
  // Sun rays slanting through the water.
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 5; i += 1) {
    polygon(ctx, [[60 + i * 120, 0], [130 + i * 120, 0], [60 + i * 120, 470], [0 + i * 120, 470]], '#caf0f8');
  }
  ctx.restore();
  scatter(ctx, 77, 46, { x: 16, y: 30, w: 568, h: 430 }, (x, y, r) => {
    ring(ctx, x, y, 3 + r * 7, 'rgba(255,255,255,0.5)', 2);
  });
  // Jellyfish drifting at the top.
  for (const [jx, jy, s] of [[104, 104, 1], [512, 78, 0.75]]) {
    ctx.beginPath();
    ctx.arc(jx, jy + Math.sin(t + jx) * 5, 38 * s, Math.PI, 0);
    ctx.quadraticCurveTo(jx + 38 * s, jy + 20 * s, jx, jy + 14 * s);
    ctx.quadraticCurveTo(jx - 38 * s, jy + 20 * s, jx - 38 * s, jy);
    ctx.fillStyle = 'rgba(255,183,220,0.85)';
    ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      curve(ctx, jx - 28 * s + i * 14 * s, jy + 16 * s, jx - 36 * s + i * 16 * s, jy + 52 * s,
        jx - 28 * s + i * 14 * s, jy + 86 * s, 'rgba(255,183,220,0.8)', 5 * s);
    }
    circle(ctx, jx - 12 * s, jy - 8 * s, 4 * s, '#7a2e5c');
    circle(ctx, jx + 12 * s, jy - 8 * s, 4 * s, '#7a2e5c');
  }
  if (!alt.has('jellyfish-missing')) {
    circle(ctx, 300, 66, 20, 'rgba(190,240,255,0.8)');
    for (let i = 0; i < 4; i += 1) {
      curve(ctx, 286 + i * 10, 80, 280 + i * 12, 108, 288 + i * 10, 132, 'rgba(190,240,255,0.75)', 4);
    }
  }
  seaTurtle(ctx, 238, 196, alt, t);
  // A school of striped fish; one is absent in the twin.
  reefFish(ctx, 452, 210, 0.85, '#ffd166', '#4361ee');
  reefFish(ctx, 516, 258, 0.7, '#ffd166', '#4361ee');
  if (!alt.has('school-fish')) reefFish(ctx, 420, 272, 0.62, '#ff9f6e', '#c44536');
  reefFish(ctx, 96, 300, 0.78, '#4cc9f0', '#ffffff', -1);
  reefFish(ctx, 150, 352, 0.6, '#4cc9f0', '#ffffff', -1);
  // Sand, rocks and the reef garden.
  ellipse(ctx, 300, 668, 380, 128, '#f4e3b2');
  ellipse(ctx, 90, 560, 120, 52, '#6c8a9e');
  ellipse(ctx, 520, 566, 130, 58, '#5d7d92');
  coralBranch(ctx, 84, 580, 1.15, alt.has('coral-color') ? '#2ec4b6' : '#ef476f');
  coralBranch(ctx, 196, 600, 0.85, '#ff9f6e', 4);
  coralBranch(ctx, 532, 592, 1.0, '#c77dff');
  for (const x of [150, 438, 478]) {
    for (let i = 0; i < 4; i += 1) {
      curve(ctx, x + i * 10, 620, x + i * 12 - 14, 540, x + i * 16 - 20, 470 - i * 16, '#2a9d6e', 8);
    }
  }
  octopus(ctx, 330, 452, alt);
  // Treasure chest, its lid open or shut.
  softShadow(ctx, 128, 540, 66, 12);
  roundRect(ctx, 74, 486, 108, 52, 8, '#8d5a33');
  rect(ctx, 74, 506, 108, 10, '#6f4423');
  if (alt.has('chest-closed')) {
    ctx.beginPath();
    ctx.arc(128, 488, 54, Math.PI, 0);
    ctx.fillStyle = '#a9713f';
    ctx.fill();
  } else {
    ctx.save();
    ctx.translate(76, 488);
    ctx.rotate(-0.85);
    ctx.beginPath();
    ctx.arc(52, 0, 52, Math.PI, 0);
    ctx.fillStyle = '#a9713f';
    ctx.fill();
    ctx.restore();
    circle(ctx, 104, 484, 13, '#ffd166');
    circle(ctx, 132, 478, 15, '#ffe29a');
    circle(ctx, 156, 486, 12, '#ffd166');
    sparkle(ctx, 128, 458, 14, '#fff3b0');
  }
  roundRect(ctx, 116, 500, 24, 30, 5, '#ffd166');
  circle(ctx, 128, 513, 6, '#8d5a33');
  star(ctx, 452, 548, 30, alt.has('starfish-color') ? '#4cc9f0' : '#ff9f6e');
  circle(ctx, 452, 548, 6, '#ffffff');
  star(ctx, 246, 574, 20, '#ef6f9c');
  // Seahorse curled around the seaweed.
  ctx.save();
  ctx.translate(492, 420);
  if (alt.has('seahorse-flip')) ctx.scale(-1, 1);
  curve(ctx, 0, -52, 30, -30, 18, 8, '#ffb703', 17);
  curve(ctx, 18, 8, 6, 44, -22, 52, '#ffb703', 13);
  circle(ctx, 2, -58, 17, '#ffb703');
  polygon(ctx, [[12, -66], [42, -58], [12, -48]], '#ffb703');
  circle(ctx, 6, -62, 4, '#5c3d00');
  triangle(ctx, -14, -34, -40, -48, -34, -12, '#fb8500');
  for (let i = 0; i < 4; i += 1) ring(ctx, 8 - i * 2, -26 + i * 20, 13, 'rgba(160,90,0,0.45)', 4);
  ctx.restore();
  vignette(ctx, 0.14);
}
