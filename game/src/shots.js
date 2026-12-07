// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one stages
// the real game state — a fresh world, then the honest moves a player would
// have made — and freezes it, so the frame is what the game really looks
// like at that moment, and the same seed always gives the same frame.
import { ITEM_BRASS_KEY, ITEM_MATCHES, ITEM_OIL_CAN, ITEM_PRISM, SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP } from './config.js';
import { giveItem, startDialogue } from './state.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { gullLines } from './dialogue.js';

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * start: the title over the stormy cliff. play: mid-game in the lamp room,
 * oil can and brass key in the satchel, the gull talking. puzzle: Maren's
 * cottage, the prism in hand, Maren mid-advice. end: the lamp lit, the
 * ship turning away.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    state.scene = SCENE_LAMP;
    state.playerX = 480;
    state.time = 42;
    giveItem(state, ITEM_OIL_CAN);
    giveItem(state, ITEM_BRASS_KEY);
    state.flags.talkedGull = true;
    state.flags.matLifted = true;
    startDialogue(state, 'Captain Beak', gullLines(state));
    state.message = 'The tank is dry and the lens is cracked. Oil, prism, then a match.';
    state.objective = 'Fill the tank, fit the prism, light the lamp.';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    // No dialogue here: the cottage, Maren, the open chest and the fire
    // all read at a glance, with the prism and matches in the satchel.
    // (The play shot carries the dialogue line.)
    state.scene = SCENE_COTTAGE;
    state.playerX = 480;
    state.facing = 1;
    state.time = 88;
    giveItem(state, ITEM_PRISM);
    giveItem(state, ITEM_MATCHES);
    state.flags.talkedMaren = true;
    state.flags.matLifted = true;
    state.flags.chestOpen = true;
    state.message = 'The prism is yours. The lamp room is waiting, up the lighthouse stairs.';
    state.objective = 'Fit the prism, fill the tank, light the lamp.';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    state.scene = SCENE_LAMP;
    state.playerX = 820;
    state.time = 130;
    state.flags.tankFilled = true;
    state.flags.prismFitted = true;
    state.flags.lampLit = true;
    state.won = true;
    state.winTime = 130;
    state.message = 'The light is lit. The ship turns away from the rocks.';
    state.objective = 'The light is lit — Gull Rock keeps its promise.';
    return { screen: SCREEN_END };
  }
  // start (and any unknown name): the title over the cliff, gull on the fence.
  state.scene = SCENE_CLIFF;
  state.playerX = 640;
  state.time = 12;
  state.message = 'The lamp is dark and a ship is coming. Find a way to relight it.';
  return { screen: SCREEN_TITLE };
}
