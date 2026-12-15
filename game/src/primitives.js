// Shared flat-illustration drawing primitives for every BLOOMHUNT scene.
// All coordinates are in the 600x620 logical scene space; the game scales
// each panel to the window, so painters never think about pixels.

export const SCENE_W = 600;
export const SCENE_H = 620;

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(ctx, x, y, r, stroke, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokePath(ctx, points, stroke, width = 3, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function verticalGradient(ctx, stops, y0 = 0, y1 = SCENE_H) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function sky(ctx, stops) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, verticalGradient(ctx, stops));
}

// Deterministic pseudo-random from a seed, so both panels (and every
// screenshot) scatter stars, grass and pebbles in exactly the same places.
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function scatter(ctx, seed, count, area, drawOne) {
  const random = seeded(seed);
  for (let i = 0; i < count; i += 1) {
    drawOne(area.x + random() * area.w, area.y + random() * area.h, random(), i);
  }
}

export function flower(ctx, x, y, r, petal, center, petals = 6) {
  for (let i = 0; i < petals; i += 1) {
    const angle = (i / petals) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(angle) * r * 0.72, y + Math.sin(angle) * r * 0.72,
      r * 0.58, r * 0.38, petal, angle);
  }
  circle(ctx, x, y, r * 0.42, center);
}

export function leaf(ctx, x, y, length, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.5, length * 0.34, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 52 * scale, 24 * scale, fill);
  ellipse(ctx, x - 38 * scale, y + 8 * scale, 36 * scale, 18 * scale, fill);
  ellipse(ctx, x + 40 * scale, y + 8 * scale, 38 * scale, 19 * scale, fill);
  ellipse(ctx, x + 4 * scale, y - 16 * scale, 34 * scale, 22 * scale, fill);
}

export function star(ctx, x, y, r, fill) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
  }
  polygon(ctx, points, fill);
}

export function sparkle(ctx, x, y, r, fill) {
  polygon(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y],
    [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28],
    [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}

export function butterfly(ctx, x, y, scale, wing, spot, flutter = 0) {
  const lift = Math.sin(flutter) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, -13, -8 - lift * 8, 15, 10, wing, -0.6 - lift);
  ellipse(ctx, 13, -8 - lift * 8, 15, 10, wing, 0.6 + lift);
  ellipse(ctx, -11, 8, 12, 8, wing, 0.5);
  ellipse(ctx, 11, 8, 12, 8, wing, -0.5);
  circle(ctx, -14, -9 - lift * 8, 4, spot);
  circle(ctx, 14, -9 - lift * 8, 4, spot);
  ellipse(ctx, 0, 0, 4, 15, '#3a2b3f');
  curve(ctx, 0, -13, -8, -24, -14, -26, '#3a2b3f', 2);
  curve(ctx, 0, -13, 8, -24, 14, -26, '#3a2b3f', 2);
  ctx.restore();
}

export function pottedPlant(ctx, x, y, scale, pot, leafColor, bloom, bloomCount = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = 0; i < 7; i += 1) {
    const angle = -Math.PI / 2 + (i - 3) * 0.34;
    leaf(ctx, 0, -18, 58 - Math.abs(i - 3) * 6, angle, leafColor);
  }
  for (let i = 0; i < bloomCount; i += 1) {
    flower(ctx, (i - (bloomCount - 1) / 2) * 30, -62 - (i % 2) * 14, 13, bloom, '#ffd166');
  }
  polygon(ctx, [[-30, -22], [30, -22], [23, 34], [-23, 34]], pot);
  rect(ctx, -34, -30, 68, 13, pot);
  ctx.restore();
}

export function pineTree(ctx, x, y, scale, dark, light) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rect(ctx, -6, -34, 12, 36, '#5b3a29');
  triangle(ctx, -46, -26, 46, -26, 0, -104, dark);
  triangle(ctx, -38, -66, 38, -66, 0, -138, light);
  triangle(ctx, -28, -102, 28, -102, 0, -166, dark);
  ctx.restore();
}

export function label(ctx, text, x, y, size, fill, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px ui-rounded, "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.18) {
  ellipse(ctx, x, y, rx, ry, `rgba(24, 18, 38, ${alpha})`);
}

export function vignette(ctx, alpha = 0.16) {
  const gradient = ctx.createRadialGradient(300, 300, 240, 300, 320, 560);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, `rgba(16,10,34,${alpha})`);
  rect(ctx, 0, 0, SCENE_W, SCENE_H, gradient);
}
