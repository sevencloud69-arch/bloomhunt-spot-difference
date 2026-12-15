// Screenshot staging behind ?shot=cover|observatory|reef|complete.
// Each frame is the real game mid-hunt: markers already bloomed, several
// differences still unfound, the counter showing how many remain.

export function stageShot(game, name) {
  game.shotMode = true;
  game.time = 2.4;
  const stage = (sceneIndex, foundIds, score, streak, timeLeft, trail, hintId) => {
    game.startScene(sceneIndex, true);
    game.score = score;
    game.sceneScore = score;
    game.streak = streak;
    game.bestStreak = streak;
    game.timeLeft = timeLeft;
    game.found = new Set(foundIds);
    game.foundOrder = [...foundIds];
    const byId = (id) => game.scene.differences.find((d) => d.id === id);
    if (trail) {
      const from = byId(trail[0]);
      const to = byId(trail[1]);
      game.bloomTrail = {
        from: { x: from.x, y: from.y },
        to: { x: to.x, y: to.y },
        started: game.time,
      };
    }
    if (hintId) {
      game.hintRing = { id: hintId, started: game.time, until: game.time + 99 };
      game.hintsLeft = 2;
      game.hintsUsed = 1;
    }
    game.state = 'playing';
  };

  if (name === 'menu') {
    stage(0, [], 0, 0, 150, null, null);
    game.state = 'menu';
  } else if (name === 'observatory') {
    // The glaring changes are found; the subtle ones still hide.
    stage(2, ['moon-phase', 'dome-flag', 'observatory-window'],
      3480, 3, 118, ['observatory-window', 'owl-eyes'], 'owl-eyes');
  } else if (name === 'reef') {
    stage(3, ['jellyfish-missing', 'school-fish', 'octopus-color', 'chest-closed', 'starfish-color'],
      6925, 5, 96, ['octopus-color', 'seahorse-flip'], null);
  } else if (name === 'complete') {
    game.startScene(5, true);
    const every = game.scene.differences.map((d) => d.id);
    stage(5, every, 9840, 9, 74, null, null);
    game.starsEarned = 3;
    game.timeBonus = 370;
    game.state = 'complete';
  } else {
    // Cover: the greenhouse, the two glaring changes bloomed, three subtle
    // differences still hiding, petals drifting toward the hanging basket.
    stage(0, ['can-color', 'butterfly-color'], 1250, 2, 107,
      ['butterfly-color', 'basket-bloom'], null);
  }
}
