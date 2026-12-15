// The six BLOOMHUNT scenes and every difference hidden in them.
// Coordinates are in the 600x620 logical scene space shared by both panels;
// `kind` names how the twin was changed, shown on the completion card.

import { paintAlpine, paintGreenhouse } from './scenes-land.js';
import { paintCoralReef, paintKoiPond } from './scenes-water.js';
import { paintKiteFestival, paintObservatory } from './scenes-sky.js';

function diff(id, x, y, kind, label, r = 48) {
  return { id, x, y, kind, label, r };
}

export const SCENES = [
  {
    id: 'greenhouse',
    name: 'Greenhouse Dawn',
    tagline: 'Warm glass, sleepy cat, first light',
    seconds: 150,
    paint: paintGreenhouse,
    accent: '#57a773',
    differences: [
      diff('sun-ray', 104, 118, 'missing', 'One sun ray is gone', 62),
      diff('basket-bloom', 302, 112, 'missing', 'The hanging basket lost a bloom'),
      diff('butterfly-color', 452, 150, 'recolored', 'The butterfly changed its wings'),
      diff('cat-ear', 284, 520, 'recolored', 'The cat has one grey ear'),
      diff('can-color', 492, 548, 'recolored', 'The watering can turned violet'),
    ],
  },
  {
    id: 'koi-pond',
    name: 'Koi Pond at Noon',
    tagline: 'Seven changes ripple under the bridge',
    seconds: 165,
    paint: paintKoiPond,
    accent: '#219ebc',
    differences: [
      diff('bridge-lantern', 300, 92, 'missing', 'The bridge lantern vanished'),
      diff('dragonfly-wings', 500, 238, 'recolored', 'The dragonfly gilded its wings'),
      diff('koi-spot', 196, 420, 'missing', 'A koi lost one of its spots', 58),
      diff('koi-flip', 420, 462, 'flipped', 'One koi swims the other way', 58),
      diff('lily-color', 452, 386, 'recolored', 'The lotus turned violet'),
      diff('frog-missing', 142, 490, 'missing', 'The frog hopped away'),
      diff('ripple-ring', 478, 330, 'missing', 'A ripple ring faded out'),
    ],
  },
  {
    id: 'observatory',
    name: 'Night Observatory',
    tagline: 'The sky itself has been edited',
    seconds: 180,
    paint: paintObservatory,
    accent: '#7d8ca3',
    differences: [
      diff('moon-phase', 104, 108, 'changed', 'The moon waned to a crescent', 58),
      diff('planet-ring', 238, 150, 'recolored', 'The planet ring turned to ice'),
      diff('constellation-star', 452, 118, 'missing', 'The Kite lost a star'),
      diff('comet-tail', 396, 330, 'recolored', 'The comet trails pink now', 58),
      diff('dome-flag', 292, 238, 'recolored', 'The dome flag changed colour'),
      diff('observatory-window', 404, 522, 'changed', 'One window went dark'),
      diff('owl-eyes', 512, 434, 'changed', 'The owl fell asleep'),
    ],
  },
  {
    id: 'coral-reef',
    name: 'Coral Reef',
    tagline: 'Eight changes in the blue garden',
    seconds: 195,
    paint: paintCoralReef,
    accent: '#0077b6',
    differences: [
      diff('jellyfish-missing', 300, 92, 'missing', 'A jellyfish drifted off'),
      diff('turtle-spot', 238, 212, 'missing', 'The turtle lost a shell plate', 58),
      diff('school-fish', 420, 272, 'missing', 'One fish left the school'),
      diff('seahorse-flip', 492, 420, 'flipped', 'The seahorse faces the other way'),
      diff('octopus-color', 330, 470, 'recolored', 'The octopus turned violet', 62),
      diff('coral-color', 84, 520, 'recolored', 'The coral turned to jade', 58),
      diff('chest-closed', 128, 500, 'changed', 'The treasure chest slammed shut', 58),
      diff('starfish-color', 452, 548, 'recolored', 'The starfish turned blue'),
    ],
  },
  {
    id: 'alpine-station',
    name: 'Alpine Station',
    tagline: 'Nine changes before the train leaves',
    seconds: 210,
    paint: paintAlpine,
    accent: '#c44536',
    differences: [
      diff('steam-puff', 288, 314, 'missing', 'A steam puff never formed', 48),
      diff('sign-letter', 168, 304, 'missing', 'The station lost a letter', 58),
      diff('clock-time', 168, 344, 'changed', 'The station clock jumped', 42),
      diff('pine-missing', 316, 420, 'missing', 'A pine tree is missing', 58),
      diff('lamp-off', 300, 362, 'changed', 'The platform lamp went out', 42),
      diff('window-dark', 196, 406, 'changed', 'One station window went dark', 42),
      diff('signal-light', 96, 438, 'changed', 'The signal turned green', 42),
      diff('suitcase-missing', 280, 514, 'missing', 'A suitcase was taken away'),
      diff('carriage-stripe', 538, 486, 'recolored', 'The carriage stripe turned gold', 56),
    ],
  },
  {
    id: 'kite-festival',
    name: 'Kite Festival at Dusk',
    tagline: 'Nine changes in the last light',
    seconds: 225,
    paint: paintKiteFestival,
    accent: '#c65d7b',
    differences: [
      diff('kite-color', 392, 150, 'recolored', 'The hero kite changed colour', 58),
      diff('kite-bows', 378, 300, 'missing', 'The kite tail lost a bow', 52),
      diff('dusk-cloud', 252, 82, 'missing', 'A dusk cloud dissolved', 52),
      diff('bird-missing', 286, 207, 'missing', 'One bird flew home early', 46),
      diff('tree-apple', 104, 262, 'missing', 'An apple was picked'),
      diff('bunting-flag', 346, 372, 'recolored', 'One bunting flag turned white'),
      diff('child-hat', 330, 430, 'recolored', 'A hat changed colour'),
      diff('cake-cherry', 482, 524, 'missing', 'The cake lost its cherry'),
      diff('dog-spot', 232, 582, 'missing', 'The dog lost its spot'),
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce(
  (sum, scene) => sum + scene.differences.length, 0,
);

export const DIFFERENCE_KINDS = ['missing', 'recolored', 'flipped', 'changed'];
