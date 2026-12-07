// The world: three scenes, their hotspots, and the puzzle chain that ties
// them together. A click walks Wren to the hotspot first, then the hotspot
// answers — that walk-then-use beat is what makes it feel like a point and
// click adventure rather than a menu.
//
// The chain: oil can (cliff) -> brass key under the mat (cottage) ->
// prism from the chest (cottage) -> matches from the mantel (cottage) ->
// oil into the tank, prism into the lens, match to the lamp (lamp room).
import {
  GROUND,
  ITEM_BRASS_KEY,
  ITEM_MATCHES,
  ITEM_OIL_CAN,
  ITEM_PRISM,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  WALK_SPEED,
} from './config.js';
import { diaryLines, gullLines, marenLines, shipLines } from './dialogue.js';
import { advanceDialogue, giveItem, hasItem, say, startDialogue, takeItem } from './state.js';

// A hotspot: a labelled, clickable region of a scene.
function hotspot(id, x, y, w, h, label, action) {
  return { id, x, y, w, h, label, action };
}

/** Walk target for a hotspot: the ground point nearest its centre. */
function walkTo(state, spot) {
  const ground = GROUND[state.scene];
  state.targetX = Math.max(60, Math.min(1220, spot.x + spot.w / 2));
  state.pendingAction = spot;
  state.groundY = ground;
}

/** The lighthouse door: the way up to the lamp room. */
function doorAction(state) {
  state.scene = SCENE_LAMP;
  state.playerX = 640;
  state.targetX = null;
  say(state, 'The stairs wind up and up, smelling of salt and old oil. The lamp room is cold and dark.');
}

/** The cottage door on the cliff, and the stairs back down from the lamp room. */
function cottageDoorAction(state) {
  state.scene = SCENE_COTTAGE;
  state.playerX = 200;
  state.targetX = null;
  say(state, 'Warmth, peat smoke, and the smell of Maren\'s tea. The storm sounds far away in here.');
}

function stairsDownAction(state) {
  state.scene = SCENE_CLIFF;
  state.playerX = 640;
  state.targetX = null;
  say(state, 'Back down the stairs, out into the rain. The ship is still out there.');
}

function oilCanAction(state) {
  if (hasItem(state, ITEM_OIL_CAN)) {
    say(state, 'The oil can is already in your satchel. Heavy, full, and smelling of lamp oil.');
    return;
  }
  giveItem(state, ITEM_OIL_CAN);
  say(state, 'Taken: the oil can. It sloshes, full. The lamp room tank is waiting for it.');
}

function gullAction(state) {
  state.flags.talkedGull = true;
  startDialogue(state, 'Captain Beak', gullLines(state));
}

function shipAction(state) {
  startDialogue(state, 'Wren', shipLines(state));
}

function signpostAction(state) {
  say(state, 'The signpost reads: GULL ROCK LIGHT — EST. 1847. "KEEP THE LIGHT, KEEP THE SHIPS."');
}

function marenAction(state) {
  const first = !state.flags.talkedMaren;
  state.flags.talkedMaren = true;
  startDialogue(state, 'Maren', marenLines(state));
  if (first) say(state, 'Maren remembers everything the lighthouse forgot.');
}

function matAction(state) {
  if (state.flags.matLifted) {
    say(state, 'Just a worn mat now. The key is already in your pocket.');
    return;
  }
  state.flags.matLifted = true;
  giveItem(state, ITEM_BRASS_KEY);
  say(state, 'Under the mat: a small brass key, warm from the fire. Of course it was under the mat.');
}

function chestAction(state, usedItem) {
  if (state.flags.chestOpen) {
    say(state, 'The chest stands open and empty. The prism is already with you.');
    return;
  }
  if (usedItem === ITEM_BRASS_KEY) {
    state.flags.chestOpen = true;
    takeItem(state, ITEM_BRASS_KEY);
    giveItem(state, ITEM_PRISM);
    say(state, 'The key turns with a satisfying click. Inside, wrapped in oilcloth: a crystal prism, catching the firelight.');
    return;
  }
  say(state, 'Locked tight. The chest wants a key — a small brass one, by the look of the keyhole.');
}

function matchesAction(state) {
  if (hasItem(state, ITEM_MATCHES)) {
    say(state, 'You already carry the matches. One dry spark is all the lamp needs.');
    return;
  }
  giveItem(state, ITEM_MATCHES);
  say(state, 'Taken: a box of matches from the mantel. Dry, thank the saints. The lamp is waiting.');
}

function fireplaceAction(state) {
  say(state, 'Peat burns low in the grate. Maren says a fire kept is a promise kept.');
}

function barrelAction(state) {
  say(state, 'The oil barrel is bone dry — you used the last of it weeks ago. The can by the fence is the only oil left.');
}

function windowAction(state) {
  say(state, 'Through the little window: rain, black sea, and — far off — a ship\'s lantern, too close to the rocks.');
}

function lensAction(state, usedItem) {
  if (state.flags.prismFitted) {
    say(state, 'The prism sits in the cradle, throwing little rainbows across the dark room.');
    return;
  }
  if (usedItem === ITEM_PRISM) {
    state.flags.prismFitted = true;
    takeItem(state, ITEM_PRISM);
    say(state, 'The prism slides into the cradle with a soft click. The cracked lens is whole again — it only needs oil and a flame.');
    return;
  }
  say(state, 'The great Fresnel lens is dark, and one pane is cracked clean through. It needs its prism before it can throw light.');
}

function tankAction(state, usedItem) {
  if (state.flags.tankFilled) {
    say(state, 'The tank is full, oil gleaming at the brim. It only needs the lens and a flame.');
    return;
  }
  if (usedItem === ITEM_OIL_CAN) {
    state.flags.tankFilled = true;
    takeItem(state, ITEM_OIL_CAN);
    say(state, 'Glug, glug... the tank fills. The lamp can burn now — once the lens is mended and lit.');
    return;
  }
  say(state, 'The oil tank is dry as a bone. It needs lamp oil — the can from the cliff path.');
}

function lampAction(state, usedItem) {
  if (state.flags.lampLit) {
    say(state, 'The lamp burns bright and steady, sweeping the sea. The light is lit.');
    return;
  }
  if (!state.flags.tankFilled) {
    say(state, 'The wick is dry — the tank must be filled with oil first.');
    return;
  }
  if (!state.flags.prismFitted) {
    say(state, 'The lamp could burn, but the cracked lens would scatter the light. Fit the prism first.');
    return;
  }
  if (usedItem === ITEM_MATCHES) {
    state.flags.lampLit = true;
    state.won = true;
    state.winTime = state.time;
    takeItem(state, ITEM_MATCHES);
    say(state, 'The match flares — the wick catches — the prism wakes — and Gull Rock blazes back to life!');
    return;
  }
  say(state, 'Oil, prism... all that is missing is a flame. A match would do it.');
}

function diaryAction(state) {
  startDialogue(state, 'Diary', diaryLines());
}

/**
 * Hotspots for a scene. Each carries the action run when Wren reaches it;
 * when an inventory item is selected, the action gets the item first so the
 * puzzle logic can answer "use X on Y".
 */
export function hotspotsFor(state) {
  switch (state.scene) {
    case SCENE_CLIFF:
      return [
        hotspot('door', 560, 180, 160, 380, 'Lighthouse door — climb to the lamp room', (s) => doorAction(s)),
        hotspot('cottage-door', 120, 380, 130, 180, 'Cottage door — visit Maren', (s) => cottageDoorAction(s)),
        hotspot('oil-can', 950, 500, 90, 60, 'Oil can', (s) => oilCanAction(s)),
        hotspot('gull', 880, 300, 120, 110, 'Captain Beak the gull', (s) => gullAction(s)),
        hotspot('ship', 90, 330, 260, 110, 'The ship', (s) => shipAction(s)),
        hotspot('signpost', 330, 430, 90, 130, 'Old signpost', (s) => signpostAction(s)),
      ];
    case SCENE_COTTAGE:
      return [
        hotspot('maren', 830, 300, 150, 260, 'Maren, the retired keeper', (s) => marenAction(s)),
        hotspot('mat', 560, 520, 160, 40, 'Worn doormat', (s) => matAction(s)),
        hotspot('chest', 240, 440, 170, 120, 'Locked chest', (s, item) => chestAction(s, item)),
        hotspot('matches', 1020, 330, 90, 60, 'Matches on the mantel', (s) => matchesAction(s)),
        hotspot('fireplace', 180, 330, 170, 230, 'Fireplace', (s) => fireplaceAction(s)),
        hotspot('barrel', 1080, 470, 100, 90, 'Oil barrel', (s) => barrelAction(s)),
        hotspot('window', 620, 210, 130, 130, 'Little window', (s) => windowAction(s)),
        hotspot('door-out', 40, 360, 90, 200, 'Door — back to the cliff', (s) => stairsDownAction(s)),
      ];
    case SCENE_LAMP:
      return [
        hotspot('lens', 520, 120, 240, 200, 'The great lens', (s, item) => lensAction(s, item)),
        hotspot('tank', 220, 400, 140, 160, 'Oil tank', (s, item) => tankAction(s, item)),
        hotspot('lamp', 600, 320, 80, 90, 'The lamp wick', (s, item) => lampAction(s, item)),
        hotspot('diary', 950, 420, 110, 80, "Keeper's diary", (s) => diaryAction(s)),
        hotspot('stairs', 40, 360, 110, 200, 'Stairs down', (s) => stairsDownAction(s)),
      ];
    default:
      return [];
  }
}

/** The hotspot under a point, or null. */
export function hotspotAt(state, x, y) {
  for (const spot of hotspotsFor(state)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/**
 * Handle a click at stage coordinates (x, y). Dialogue advances first;
 * otherwise a selected item is used on the hotspot, or Wren walks to it.
 * Clicking bare ground just walks there.
 */
export function handleClick(state, x, y) {
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    walkTo(state, spot);
    return;
  }
  state.targetX = Math.max(60, Math.min(1220, x));
  state.pendingAction = null;
  state.selectedItem = null;
}

/** Advance the world one fixed step: walking, then the pending action. */
export function stepWorld(state, dt) {
  state.time += dt;
  if (state.targetX !== null) {
    const dx = state.targetX - state.playerX;
    const distance = Math.abs(dx);
    const move = WALK_SPEED * dt;
    if (distance <= move) {
      state.playerX = state.targetX;
      state.targetX = null;
      state.walking = false;
      const pending = state.pendingAction;
      state.pendingAction = null;
      if (pending) {
        state.moves += 1;
        const used = state.selectedItem;
        state.selectedItem = null;
        pending.action(state, used);
      }
    } else {
      state.playerX += Math.sign(dx) * move;
      state.facing = Math.sign(dx);
      state.walking = true;
      state.walkPhase += dt * 10;
    }
  } else {
    state.walking = false;
  }
}
