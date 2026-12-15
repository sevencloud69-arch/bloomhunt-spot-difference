// BLOOMHUNT boot: size the canvas, stage a screenshot frame if asked, play.

import { BloomHunt } from './game.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = new BloomHunt(canvas, (message) => {
  status.textContent = message;
});

game.resize();
const params = new URLSearchParams(window.location.search);
const sceneParam = Number(params.get('scene'));
if (sceneParam >= 1 && sceneParam <= 6) game.startScene(sceneParam - 1, true);
const shot = params.get('shot');
if (shot) stageShot(game, shot);
game.run();
