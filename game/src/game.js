// BLOOMHUNT game state, input, HUD and overlays.
// The twist: every difference you find blooms, and its petals drift in a
// trail that points toward the nearest difference still hiding.

import { SCENES, TOTAL_DIFFERENCES } from './scene-catalog.js';
import { SCENE_H, SCENE_W, circle, ellipse, flower, label, ring, roundRect, star } from './primitives.js';
import { BloomAudio } from './audio.js';

const INK = '#241b33';
const PAPER = '#fff8ec';
const GOLD = '#ffd166';
const ROSE = '#ef476f';

export class BloomHunt {
  constructor(canvas, announce) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.announce = announce || (() => {});
    this.audio = new BloomAudio();
    this.sceneIndex = 0;
    this.state = 'playing';
    this.shotMode = false;
    this.time = 0;
    this.lastFrame = 0;
    this.buttons = [];
    this.mouse = { x: -100, y: -100, inside: false };
    this.reticle = { panel: 0, x: 300, y: 310, visible: false };
    this.progress = this.loadProgress();
    this.startScene(0, true);
    this.bindInput();
  }

  loadProgress() {
    try {
      const raw = window.localStorage.getItem('bloomhunt-progress-v1');
      if (raw) return JSON.parse(raw);
    } catch { /* private mode: play without saving */ }
    return { stars: {}, best: 0 };
  }

  saveProgress() {
    try {
      window.localStorage.setItem('bloomhunt-progress-v1', JSON.stringify(this.progress));
    } catch { /* saving is a bonus, never a blocker */ }
  }

  get scene() {
    return SCENES[this.sceneIndex];
  }

  get remaining() {
    return this.scene.differences.filter((d) => !this.found.has(d.id));
  }

  startScene(index, keepScore = false) {
    this.sceneIndex = Math.max(0, Math.min(index, SCENES.length - 1));
    this.found = new Set();
    this.foundOrder = [];
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.hintsUsed = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeLeft = this.scene.seconds;
    this.sceneScore = 0;
    if (!keepScore) this.score = this.score || 0;
    if (this.score === undefined) this.score = 0;
    this.bloomTrail = null;
    this.hintRing = null;
    this.floaters = [];
    this.ripples = [];
    this.petals = [];
    this.state = 'playing';
    this.announce(`${this.scene.name}: find ${this.scene.differences.length} differences.`);
  }

  layout() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const top = 78;
    const bottom = 56;
    const margin = 18;
    const gap = 18;
    const slotW = (w - margin * 2 - gap) / 2;
    const slotH = h - top - bottom - 16;
    const scale = Math.min(slotW / SCENE_W, slotH / SCENE_H);
    const panelW = SCENE_W * scale;
    const panelH = SCENE_H * scale;
    const y = top + (slotH - panelH) / 2;
    return {
      w, h, top, bottom, scale, panelW, panelH,
      panels: [
        { x: margin + (slotW - panelW) / 2, y },
        { x: margin + slotW + gap + (slotW - panelW) / 2, y },
      ],
    };
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.canvas.clientWidth * ratio);
    this.canvas.height = Math.round(this.canvas.clientHeight * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  run() {
    const frame = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000 || 0);
      this.lastFrame = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  update(dt) {
    if (this.shotMode) {
      this.time = 2.4;
      return;
    }
    this.time += dt;
    if (this.state === 'playing') {
      const before = Math.ceil(this.timeLeft);
      this.timeLeft -= dt;
      if (this.timeLeft <= 10 && Math.ceil(this.timeLeft) !== before && this.timeLeft > 0) {
        this.audio.tick();
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.state = 'timeup';
        this.audio.timeUp();
        this.announce(`Time up. ${this.remaining.length} differences were still hiding.`);
      }
    }
    this.floaters = this.floaters.filter((f) => (f.age += dt) < 1.4);
    this.ripples = this.ripples.filter((r) => (r.age += dt) < 0.7);
    this.petals = this.petals.filter((p) => {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 130 * dt;
      p.spin += dt * 5;
      return p.age < 1.5;
    });
    if (this.bloomTrail && this.time - this.bloomTrail.started > 3.2) this.bloomTrail = null;
    if (this.hintRing && this.time > this.hintRing.until) this.hintRing = null;
  }

  // --- finding differences -------------------------------------------------

  markAt(panel, x, y) {
    if (this.state !== 'playing') return;
    this.audio.wake();
    const candidates = this.scene.differences
      .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
      .filter(({ d, dist }) => dist <= Math.max(d.r, 40))
      .sort((a, b) => a.dist - b.dist);
    const hit = candidates[0]?.d;
    if (hit && !this.found.has(hit.id)) {
      this.found.add(hit.id);
      this.foundOrder.push(hit.id);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = 200 + (this.streak - 1) * 25;
      this.score += points;
      this.sceneScore += points;
      this.audio.found(this.streak - 1);
      this.burstPetals(panel, hit);
      this.addFloater(panel, hit.x, hit.y - 56, `+${points}`, GOLD);
      this.announce(`Found: ${hit.label}. ${this.remaining.length} left.`);
      const nearest = this.remaining
        .map((d) => ({ d, dist: Math.hypot(d.x - hit.x, d.y - hit.y) }))
        .sort((a, b) => a.dist - b.dist)[0]?.d;
      this.bloomTrail = nearest
        ? { from: { x: hit.x, y: hit.y }, to: { x: nearest.x, y: nearest.y }, started: this.time }
        : null;
      if (this.remaining.length === 0) this.completeScene();
    } else if (hit) {
      this.addFloater(panel, x, y - 34, 'already bloomed', '#cdbfe8');
    } else {
      this.mistakes += 1;
      this.streak = 0;
      this.timeLeft = Math.max(0, this.timeLeft - 5);
      this.score = Math.max(0, this.score - 50);
      this.audio.wrong();
      this.ripples.push({ panel, x, y, age: 0 });
      this.addFloater(panel, x, y - 34, '-5s', '#ff8fab');
      this.announce(`Not a difference. ${this.remaining.length} still hiding.`);
    }
  }

  completeScene() {
    const timeBonus = Math.round(this.timeLeft) * 5;
    this.score += timeBonus;
    this.sceneScore += timeBonus;
    this.timeBonus = timeBonus;
    const clean = this.mistakes + this.hintsUsed;
    this.starsEarned = clean === 0 ? 3 : clean <= 3 ? 2 : 1;
    const previous = this.progress.stars[this.scene.id] || 0;
    this.progress.stars[this.scene.id] = Math.max(previous, this.starsEarned);
    this.progress.best = Math.max(this.progress.best || 0, this.score);
    this.saveProgress();
    const allDone = SCENES.every((s) => this.progress.stars[s.id]);
    this.state = allDone ? 'campaign' : 'complete';
    if (allDone) this.audio.campaignComplete();
    else this.audio.sceneComplete();
    this.announce(`${this.scene.name} complete with ${this.starsEarned} stars.`);
  }

  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0 || this.remaining.length === 0) return;
    this.audio.wake();
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - 150);
    const target = this.remaining[Math.floor(Math.random() * this.remaining.length)];
    this.hintRing = { id: target.id, until: this.time + 3.4, started: this.time };
    this.audio.hint();
    this.announce('A hint ring circles one hiding difference.');
  }

  burstPetals(panel, diff) {
    const colors = ['#ff8fab', '#ffd166', '#ffffff', '#c77dff'];
    for (let i = 0; i < 22; i += 1) {
      const angle = (i / 22) * Math.PI * 2;
      const speed = 70 + (i % 5) * 26;
      this.petals.push({
        panel, x: diff.x, y: diff.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
        age: 0, spin: angle, color: colors[i % colors.length],
      });
    }
  }

  addFloater(panel, x, y, text, color) {
    this.floaters.push({ panel, x, y, text, color, age: 0 });
  }

  // --- input ----------------------------------------------------------------

  bindInput() {
    this.canvas.addEventListener('pointermove', (event) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: true };
    });
    this.canvas.addEventListener('pointerleave', () => { this.mouse.inside = false; });
    this.canvas.addEventListener('pointerdown', (event) => {
      const rect = this.canvas.getBoundingClientRect();
      this.clickAt(event.clientX - rect.left, event.clientY - rect.top);
    });
    window.addEventListener('keydown', (event) => this.keyDown(event));
    window.addEventListener('resize', () => this.resize());
  }

  clickAt(x, y) {
    this.audio.wake();
    for (const button of [...this.buttons].reverse()) {
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
        button.action();
        return;
      }
    }
    if (this.state !== 'playing') return;
    const { panels, scale } = this.layout();
    panels.forEach((panel, index) => {
      const localX = (x - panel.x) / scale;
      const localY = (y - panel.y) / scale;
      if (localX >= 0 && localX <= SCENE_W && localY >= 0 && localY <= SCENE_H) {
        this.reticle = { panel: index, x: localX, y: localY, visible: false };
        this.markAt(index, localX, localY);
      }
    });
  }

  keyDown(event) {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 52 : 18;
    const moves = {
      arrowleft: [-step, 0], a: [-step, 0],
      arrowright: [step, 0], d: [step, 0],
      arrowup: [0, -step], w: [0, -step],
      arrowdown: [0, step], s: [0, step],
    };
    if (moves[key]) {
      this.reticle.visible = true;
      this.reticle.x = Math.max(8, Math.min(SCENE_W - 8, this.reticle.x + moves[key][0]));
      this.reticle.y = Math.max(8, Math.min(SCENE_H - 8, this.reticle.y + moves[key][1]));
      event.preventDefault();
    } else if (key === 'tab') {
      this.reticle.panel = 1 - this.reticle.panel;
      this.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'enter' || key === ' ') {
      this.reticle.visible = true;
      if (this.state === 'complete') this.nextScene();
      else this.markAt(this.reticle.panel, this.reticle.x, this.reticle.y);
      event.preventDefault();
    } else if (key === 'h') this.useHint();
    else if (key === 'm') this.audio.toggleMute();
    else if (key === 'r') this.startScene(this.sceneIndex, true);
    else if (key === 'p' || key === 'escape') {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused' || this.state === 'menu') this.state = 'playing';
    } else if (/^[1-6]$/.test(key)) {
      this.startScene(Number(key) - 1, true);
    }
  }

  nextScene() {
    if (this.sceneIndex < SCENES.length - 1) this.startScene(this.sceneIndex + 1, true);
    else this.state = 'menu';
  }

  // --- drawing ----------------------------------------------------------------

  draw() {
    const { ctx } = this;
    const view = this.layout();
    this.buttons = [];
    const background = ctx.createLinearGradient(0, 0, 0, view.h);
    background.addColorStop(0, '#2b2140');
    background.addColorStop(1, '#191226');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, view.w, view.h);
    this.drawPanels(view);
    this.drawHud(view);
    this.drawBottomBar(view);
    if (this.state === 'menu') this.drawMenu(view);
    if (this.state === 'paused') this.drawOverlayCard(view, 'Paused', [
      'The twins wait, patiently identical.',
      'Press P or tap Resume when you are ready.',
    ], [['Resume', () => { this.state = 'playing'; }],
      ['Scenes', () => { this.state = 'menu'; }]]);
    if (this.state === 'complete' || this.state === 'campaign') this.drawComplete(view);
    if (this.state === 'timeup') this.drawTimeUp(view);
  }

  drawPanels(view) {
    const { ctx } = this;
    const alt = new Set(this.scene.differences.map((d) => d.id));
    view.panels.forEach((panel, index) => {
      ctx.save();
      roundRect(ctx, panel.x - 5, panel.y - 5, view.panelW + 10, view.panelH + 10, 22, '#0f0b1c');
      ctx.beginPath();
      ctx.roundRect(panel.x, panel.y, view.panelW, view.panelH, 17);
      ctx.clip();
      ctx.translate(panel.x, panel.y);
      ctx.scale(view.scale, view.scale);
      this.scene.paint(ctx, index === 0 ? new Set() : alt, this.time);
      this.drawBloomTrail(index);
      this.drawHintRing(index);
      this.drawMarkers(index);
      this.drawPetals(index);
      this.drawRipples(index);
      this.drawFloaters(index);
      if (this.reticle.visible && this.reticle.panel === index && this.state === 'playing') {
        this.drawReticle();
      }
      ctx.restore();
      label(ctx, index === 0 ? 'ORIGINAL' : 'THE TWIN',
        panel.x + 64, panel.y + 24, 15, 'rgba(255,248,236,0.92)', 'center', 800);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(panel.x, panel.y, view.panelW, view.panelH, 17);
      ctx.strokeStyle = this.scene.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });
    // Mouse magnifier ring.
    if (this.mouse.inside && this.state === 'playing') {
      ring(ctx, this.mouse.x, this.mouse.y, 26, 'rgba(255,248,236,0.85)', 3);
      ring(ctx, this.mouse.x, this.mouse.y, 30, 'rgba(36,27,51,0.35)', 2);
      circle(ctx, this.mouse.x, this.mouse.y, 3, ROSE);
    }
  }

  drawMarkers(panel) {
    const { ctx } = this;
    this.foundOrder.forEach((id, order) => {
      const diff = this.scene.differences.find((d) => d.id === id);
      const pulse = 1 + Math.sin(this.time * 3 + order) * 0.04;
      const r = Math.max(30, diff.r * 0.78) * pulse;
      // A ring of petals: the difference has bloomed.
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + this.time * 0.25;
        ellipse(ctx, diff.x + Math.cos(angle) * r, diff.y + Math.sin(angle) * r,
          11, 6.5, i % 2 ? '#ff8fab' : GOLD, angle);
      }
      ring(ctx, diff.x, diff.y, r, '#ffffff', 5);
      ring(ctx, diff.x, diff.y, r, ROSE, 2.5);
      circle(ctx, diff.x + r * 0.78, diff.y - r * 0.78, 14, ROSE);
      ring(ctx, diff.x + r * 0.78, diff.y - r * 0.78, 14, '#ffffff', 3);
      label(ctx, String(order + 1), diff.x + r * 0.78, diff.y - r * 0.78 + 1, 16, '#ffffff', 'center', 800);
    });
    if (this.state === 'timeup') {
      for (const diff of this.remaining) {
        ring(ctx, diff.x, diff.y, 34 + Math.sin(this.time * 4) * 4, '#ffffff', 4);
        ring(ctx, diff.x, diff.y, 34, '#8ecae6', 2);
        label(ctx, '?', diff.x, diff.y - 46, 26, '#ffffff', 'center', 800);
      }
    }
    void panel;
  }

  drawBloomTrail(panel) {
    if (!this.bloomTrail) return;
    const { ctx } = this;
    const { from, to, started } = this.bloomTrail;
    const age = this.shotMode ? 0.9 : this.time - started;
    const reach = Math.min(0.62, age * 0.55);
    const bendX = (from.x + to.x) / 2 + (to.y - from.y) * 0.16;
    const bendY = (from.y + to.y) / 2 - (to.x - from.x) * 0.16;
    const pointAt = (u) => ({
      x: (1 - u) ** 2 * from.x + 2 * (1 - u) * u * bendX + u ** 2 * to.x,
      y: (1 - u) ** 2 * from.y + 2 * (1 - u) * u * bendY + u ** 2 * to.y,
    });
    for (let i = 0; i < 7; i += 1) {
      const u = (i / 7) * reach;
      if (u <= 0.02) continue;
      const { x, y } = pointAt(u);
      const size = 15 - i * 1.1;
      circle(ctx, x, y, size + 4, 'rgba(255,255,255,0.4)');
      flower(ctx, x, y, Math.max(7, size), i % 2 ? '#ffb4c8' : GOLD, '#ffffff', 5);
    }
    // The head petal: one large glowing petal, elongated and aimed along
    // the trail, so the direction toward the next difference reads at once.
    const head = pointAt(reach);
    const ahead = pointAt(Math.min(1, reach + 0.08));
    const angle = Math.atan2(ahead.y - head.y, ahead.x - head.x);
    circle(ctx, head.x, head.y, 23, 'rgba(255,209,102,0.35)');
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);
    ellipse(ctx, 7, 0, 23, 10, GOLD);
    ellipse(ctx, 11, 0, 15, 6, '#fff3b0');
    ctx.restore();
    flower(ctx, head.x, head.y, 10, '#ff8fab', '#ffffff', 5);
    void panel;
  }

  drawHintRing(panel) {
    if (!this.hintRing) return;
    const diff = this.scene.differences.find((d) => d.id === this.hintRing.id);
    if (!diff) return;
    const { ctx } = this;
    const age = this.shotMode ? 1.1 : this.time - this.hintRing.started;
    const r = Math.max(54, 104 - age * 20);
    ctx.save();
    ctx.setLineDash([12, 10]);
    ring(ctx, diff.x, diff.y, r, GOLD, 5);
    ring(ctx, diff.x, diff.y, r + 7, 'rgba(36,27,51,0.4)', 3);
    ctx.restore();
    label(ctx, 'HINT', diff.x, diff.y - r - 18, 19, GOLD, 'center', 800);
    void panel;
  }

  drawPetals(panel) {
    const { ctx } = this;
    for (const petal of this.petals.filter((p) => p.panel === panel)) {
      ellipse(ctx, petal.x, petal.y, 10, 5.5, petal.color, petal.spin);
    }
  }

  drawRipples(panel) {
    const { ctx } = this;
    for (const ripple of this.ripples.filter((r) => r.panel === panel)) {
      const r = 12 + ripple.age * 64;
      ring(ctx, ripple.x, ripple.y, r, `rgba(255,90,120,${1 - ripple.age})`, 5);
      label(ctx, '✕', ripple.x, ripple.y, 30, '#ff5a78', 'center', 800);
    }
  }

  drawFloaters(panel) {
    const { ctx } = this;
    for (const floater of this.floaters.filter((f) => f.panel === panel)) {
      const y = floater.y - floater.age * 44;
      label(ctx, floater.text, floater.x + 2, y + 2, 27, 'rgba(36,27,51,0.65)', 'center', 800);
      label(ctx, floater.text, floater.x, y, 27, floater.color, 'center', 800);
    }
  }

  drawReticle() {
    const { ctx } = this;
    const { x, y } = this.reticle;
    ring(ctx, x, y, 34, '#ffffff', 4);
    ring(ctx, x, y, 34, ROSE, 2);
    for (const [dx, dy] of [[0, -48], [0, 48], [-48, 0], [48, 0]]) {
      circle(ctx, x + dx, y + dy, 5, GOLD);
    }
    circle(ctx, x, y, 4, ROSE);
  }

  drawHud(view) {
    const { ctx } = this;
    label(ctx, 'BLOOMHUNT', 22, 30, 30, PAPER, 'left', 900);
    label(ctx, `${this.sceneIndex + 1}/6 · ${this.scene.name}`, 22, 58, 17, '#cdbfe8', 'left', 700);
    // The counter the whole game turns on, big enough to read at a glance.
    const left = this.remaining.length;
    const pillW = 252;
    roundRect(ctx, view.w / 2 - pillW / 2, 10, pillW, 58, 29, left === 0 ? '#2a9d6e' : ROSE);
    label(ctx, left === 0 ? 'ALL FOUND!' : `${left} LEFT TO FIND`,
      view.w / 2, 34, 27, '#ffffff', 'center', 900);
    const total = this.scene.differences.length;
    for (let i = 0; i < total; i += 1) {
      circle(ctx, view.w / 2 + (i - (total - 1) / 2) * 22, 57, 6,
        i < this.found.size ? GOLD : 'rgba(255,255,255,0.45)');
    }
    label(ctx, `SCORE ${this.score.toLocaleString('en-US')}`, view.w - 22, 28, 24, PAPER, 'right', 900);
    const minutes = Math.floor(this.timeLeft / 60);
    const seconds = Math.floor(this.timeLeft % 60);
    const clock = `${minutes}:${String(seconds).padStart(2, '0')}`;
    label(ctx, clock, view.w - 22, 57, 21,
      this.timeLeft <= 20 ? '#ff8fab' : '#cdbfe8', 'right', 800);
    const barW = 170;
    const fraction = Math.max(0, this.timeLeft / this.scene.seconds);
    roundRect(ctx, view.w - 22 - barW, 64, barW, 7, 4, 'rgba(255,255,255,0.18)');
    roundRect(ctx, view.w - 22 - barW, 64, barW * fraction, 7, 4,
      this.timeLeft <= 20 ? ROSE : GOLD);
  }

  button(x, y, w, h, text, action, fill = '#3a2c55', ink = PAPER, size = 16) {
    const { ctx } = this;
    roundRect(ctx, x, y, w, h, h / 2, fill);
    label(ctx, text, x + w / 2, y + h / 2 + 1, size, ink, 'center', 800);
    this.buttons.push({ x, y, w, h, action });
  }

  drawBottomBar(view) {
    const { ctx } = this;
    const y = view.h - 46;
    label(ctx, `Streak ×${this.streak}   Mistakes ${this.mistakes}`,
      22, y + 17, 16, '#cdbfe8', 'left', 700);
    if (this.bloomTrail) {
      roundRect(ctx, 248, y + 1, 196, 32, 16, 'rgba(255,209,102,0.16)');
      label(ctx, '✿ PETAL TRAIL → next', 346, y + 18, 15, GOLD, 'center', 800);
    }
    // Scene progress across the campaign.
    SCENES.forEach((scene, i) => {
      const x = view.w / 2 + (i - 2.5) * 44;
      circle(ctx, x, y + 17, i === this.sceneIndex ? 15 : 12,
        i === this.sceneIndex ? GOLD : '#3a2c55');
      label(ctx, String(i + 1), x, y + 18, 14, i === this.sceneIndex ? INK : PAPER, 'center', 800);
      const stars = this.progress.stars[scene.id] || 0;
      if (stars) label(ctx, '★'.repeat(stars), x, y - 8, 11, GOLD, 'center', 800);
      this.buttons.push({
        x: x - 16, y: y + 1, w: 32, h: 32,
        action: () => this.startScene(i, true),
      });
    });
    let x = view.w - 22;
    const controls = [
      [this.audio.muted ? 'Sound off' : 'Sound on', 104, () => this.audio.toggleMute()],
      ['Scenes', 86, () => { this.state = 'menu'; }],
      ['Pause', 80, () => { if (this.state === 'playing') this.state = 'paused'; }],
      [`Hint ×${this.hintsLeft}`, 96, () => this.useHint()],
    ];
    for (const [text, w, action] of controls) {
      x -= w;
      this.button(x, y, w - 8, 34, text, action,
        text.startsWith('Hint') ? GOLD : '#3a2c55',
        text.startsWith('Hint') ? INK : PAPER);
    }
    label(ctx, 'Click either picture · Arrows + Enter · H hint',
      view.w / 2, y - 14, 13, 'rgba(205,191,232,0.75)', 'center', 600);
  }

  drawMenu(view) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(18,12,32,0.88)';
    ctx.fillRect(0, 0, view.w, view.h);
    label(ctx, 'BLOOMHUNT', view.w / 2, 64, 46, PAPER, 'center', 900);
    label(ctx, 'Every find blooms — and its petals point toward the next difference.',
      view.w / 2, 104, 20, '#ffd9e4', 'center', 700);
    label(ctx, `6 scenes · ${TOTAL_DIFFERENCES} differences · missing, recolored, flipped and changed`,
      view.w / 2, 132, 16, '#cdbfe8', 'center', 600);
    const cardW = Math.min(370, (view.w - 96) / 3);
    const cardH = Math.min(cardW * 0.64, (view.h - 330) / 2);
    SCENES.forEach((scene, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = view.w / 2 + (col - 1) * (cardW + 22) - cardW / 2;
      const y = 156 + row * (cardH + 54);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 16);
      ctx.clip();
      // Uniform scale, centre-cropped: the preview never distorts the scene.
      const previewScale = cardW / SCENE_W;
      ctx.translate(x, y - (SCENE_H * previewScale - cardH) / 2);
      ctx.scale(previewScale, previewScale);
      scene.paint(ctx, new Set(), this.time);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 16);
      ctx.strokeStyle = scene.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      const stars = this.progress.stars[scene.id] || 0;
      label(ctx, `${i + 1}. ${scene.name}`, x + cardW / 2, y + cardH + 20, 18, PAPER, 'center', 800);
      label(ctx, `${scene.differences.length} differences${stars ? ` · ${'★'.repeat(stars)}` : ''}`,
        x + cardW / 2, y + cardH + 42, 14, '#cdbfe8', 'center', 600);
      this.buttons.push({
        x, y, w: cardW, h: cardH + 48,
        action: () => this.startScene(i, true),
      });
    });
    this.button(view.w / 2 - 90, view.h - 58, 180, 40, 'Back to game',
      () => { this.state = 'playing'; }, ROSE, '#ffffff', 17);
  }

  drawOverlayCard(view, title, lines, actions) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(18,12,32,0.62)';
    ctx.fillRect(0, 0, view.w, view.h);
    const w = Math.min(560, view.w - 80);
    const h = 250 + lines.length * 30;
    const x = view.w / 2 - w / 2;
    const y = view.h / 2 - h / 2;
    roundRect(ctx, x, y, w, h, 26, PAPER);
    label(ctx, title, view.w / 2, y + 58, 40, INK, 'center', 900);
    lines.forEach((line, i) => {
      label(ctx, line, view.w / 2, y + 112 + i * 30, 18, '#5b4a72', 'center', 600);
    });
    const buttonW = 190;
    actions.forEach(([text, action], i) => {
      const bx = view.w / 2 + (i - (actions.length - 1) / 2) * (buttonW + 18) - buttonW / 2;
      this.button(bx, y + h - 72, buttonW, 46, text, action,
        i === 0 ? ROSE : '#3a2c55', '#ffffff', 18);
    });
  }

  drawComplete(view) {
    const { ctx } = this;
    const campaign = this.state === 'campaign';
    ctx.fillStyle = 'rgba(18,12,32,0.38)';
    ctx.fillRect(0, 0, view.w, view.h);
    const w = Math.min(556, view.w - 70);
    const labels = this.scene.differences.map((d) => d.label);
    const h = 262 + Math.ceil(labels.length / 2) * 28;
    const x = view.w / 2 - w / 2;
    const y = Math.max(86, view.h / 2 - h / 2);
    roundRect(ctx, x, y, w, h, 28, PAPER);
    label(ctx, campaign ? 'THE WHOLE GARDEN BLOOMS!' : `${this.scene.name} — all found!`,
      view.w / 2, y + 46, campaign ? 31 : 30, INK, 'center', 900);
    for (let i = 0; i < 3; i += 1) {
      star(ctx, view.w / 2 + (i - 1) * 64, y + 100, 27,
        i < (this.starsEarned || 3) ? GOLD : '#ddd2ee');
    }
    label(ctx, `Scene score ${this.sceneScore.toLocaleString('en-US')} · time bonus +${this.timeBonus || 0} · best streak ×${this.bestStreak}`,
      view.w / 2, y + 146, 17, '#5b4a72', 'center', 700);
    labels.forEach((text, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      label(ctx, `✿ ${text}`, x + 30 + col * (w / 2), y + 186 + row * 28,
        16.5, '#4a3a63', 'left', 600);
    });
    const actions = campaign
      ? [['Play again', () => { this.score = 0; this.startScene(0, true); }],
        ['Scenes', () => { this.state = 'menu'; }]]
      : [[this.sceneIndex < SCENES.length - 1 ? 'Next scene →' : 'Scenes',
          () => this.nextScene()],
        ['Replay', () => this.startScene(this.sceneIndex, true)]];
    const buttonW = 200;
    actions.forEach(([text, action], i) => {
      const bx = view.w / 2 + (i - (actions.length - 1) / 2) * (buttonW + 18) - buttonW / 2;
      this.button(bx, y + h - 66, buttonW, 46, text, action,
        i === 0 ? ROSE : '#3a2c55', '#ffffff', 18);
    });
  }

  drawTimeUp(view) {
    this.drawOverlayCard(view, 'The light faded…', [
      `${this.remaining.length} difference${this.remaining.length === 1 ? '' : 's'} still hiding — ringed in blue.`,
      `Found ${this.found.size} of ${this.scene.differences.length} · score ${this.score.toLocaleString('en-US')}`,
    ], [['Try again', () => this.startScene(this.sceneIndex, true)],
      ['Scenes', () => { this.state = 'menu'; }]]);
  }
}
