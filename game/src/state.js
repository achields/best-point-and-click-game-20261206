// The game's mutable state: where Wren is, what she carries, what the
// story remembers, and what the player is being told right now.
import { ITEM_BRASS_KEY, ITEM_MATCHES, ITEM_OIL_CAN, ITEM_PRISM, PLAYER_START_X, SCENE_CLIFF } from './config.js';

/** The human-readable name and hint shown for each inventory item. */
export const ITEM_INFO = {
  [ITEM_OIL_CAN]: { name: 'Oil Can', hint: 'Heavy with lamp oil. The lamp room tank is dry.' },
  [ITEM_BRASS_KEY]: { name: 'Brass Key', hint: 'Small, warm from the fire. It must open something here.' },
  [ITEM_PRISM]: { name: 'Prism', hint: 'A crystal that splits light into rainbows. It belongs in the lens.' },
  [ITEM_MATCHES]: { name: 'Matches', hint: 'Dry matches from the mantel. One spark is all the lamp needs.' },
};

export function createState() {
  return {
    scene: SCENE_CLIFF,
    playerX: PLAYER_START_X,
    targetX: null,
    walking: false,
    facing: 1,
    walkPhase: 0,
    inventory: [],
    selectedItem: null,
    // Story flags: what the world remembers about the player.
    flags: {
      talkedGull: false,
      talkedMaren: false,
      matLifted: false,
      chestOpen: false,
      tankFilled: false,
      prismFitted: false,
      lampLit: false,
      shipWarned: false,
    },
    dialogue: null, // { speaker, lines: string[], index } or null
    message: '', // one-line narration shown above the inventory
    objective: 'The lamp is dark and a ship is coming. Find a way to relight it.',
    time: 0,
    rainSeed: 7,
    won: false,
    winTime: 0,
    moves: 0,
  };
}

/** Reset a state object to a fresh game. */
export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  state.inventory = state.inventory.filter((entry) => entry !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

/** Show a line of narration in the message strip. */
export function say(state, text) {
  state.message = text;
}

/** Open a dialogue box; the player clicks to advance through the lines. */
export function startDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

/** Advance the open dialogue; returns true when it just closed. */
export function advanceDialogue(state) {
  if (!state.dialogue) return true;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return true;
  }
  return false;
}

export function currentDialogueLine(state) {
  if (!state.dialogue) return null;
  return { speaker: state.dialogue.speaker, text: state.dialogue.lines[state.dialogue.index] };
}
