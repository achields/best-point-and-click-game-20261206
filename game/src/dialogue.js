// Everything the characters say. Maren the keeper and Captain Beak the gull
// remember what the player has already done, so their lines change as the
// story moves: that memory is the heart of the game's dialogue.
import { ITEM_BRASS_KEY, ITEM_MATCHES, ITEM_OIL_CAN, ITEM_PRISM } from './config.js';
import { hasItem } from './state.js';

/**
 * Lines for Captain Beak, the gull on the cliff. He has watched the rock for
 * forty years and knows where everything is.
 */
export function gullLines(state) {
  if (state.flags.lampLit) {
    return [
      'Captain Beak: "SKRAA! The light! The ship turns, little keeper. You did it."',
      'Captain Beak: "I shall tell every gull from here to the mainland. You are one of us now."',
    ];
  }
  if (hasItem(state, ITEM_OIL_CAN)) {
    return [
      'Captain Beak: "Oil! Good. The tank upstairs drinks oil, and the lens drinks light."',
      'Captain Beak: "Old Maren keeps the prism in her chest. Her key sleeps under the mat, like always."',
      'Wren: "Under the mat? She really never changes."',
    ];
  }
  return [
    'Captain Beak: "SKRAA! A ship, little keeper, and the lamp is DARK. The rocks are hungry tonight."',
    'Wren: "I know, I know! The oil ran out and the lens is cracked... where do I even start?"',
    'Captain Beak: "Start where keepers always start: the oil can, by the fence. It is YOURS now."',
    'Captain Beak: "Then go to Maren. She remembers everything the lighthouse forgot."',
  ];
}

/**
 * Lines for Maren, the retired keeper in the cottage. She gives hints that
 * match the player's progress and opens the story's second half.
 */
export function marenLines(state) {
  if (state.flags.lampLit) {
    return [
      'Maren: "There she burns, child. Gull Rock remembers its keepers."',
      'Maren: "Your grandmother lit that lamp in worse storms than this. She would be proud."',
      'Wren: "Then I will keep it lit. That is the whole job, is it not?"',
    ];
  }
  if (state.flags.chestOpen && !state.flags.prismFitted) {
    return [
      'Maren: "The prism goes into the lens cradle, where the old glass cracked."',
      'Maren: "Oil first, then the prism, then a match. In that order, or the flame will sulk."',
    ];
  }
  if (state.flags.chestOpen) {
    return [
      'Maren: "You have the prism. Go. The ship will not wait for our chatting."',
    ];
  }
  if (hasItem(state, ITEM_BRASS_KEY)) {
    return [
      'Maren: "Ah, you found my key. It opens the chest by the fire — the prism is inside."',
      'Maren: "Take it, and the matches from the mantel. A keeper never climbs the stairs empty-handed."',
    ];
  }
  if (state.flags.talkedMaren) {
    return [
      'Maren: "The key? Under the mat, child. It has been under the mat for thirty years."',
      'Maren: "Some secrets a lighthouse keeps in plain sight."',
    ];
  }
  return [
    'Maren: "Wren. You came in the storm. Your grandmother would have done the same."',
    'Wren: "The lamp is out, Maren. The lens is cracked and the tank is dry. A ship is coming!"',
    'Maren: "Then listen well. The lens needs its prism — it sleeps in my chest by the fire."',
    'Maren: "My key is somewhere in this cottage... I put it somewhere sensible. Under the mat, I think."',
    'Wren: "Under the mat. Of course. I will find it, Maren. And I will light the lamp."',
  ];
}

/** The ship on the horizon: a look-at line that changes once the lamp is lit. */
export function shipLines(state) {
  if (state.flags.lampLit) {
    return ['The ship turns away from the rocks, its own lights dipping in thanks. Safe.'];
  }
  return [
    'A three-masted ship, sails reefed, running before the storm — straight for Gull Rock.',
    'If the lamp stays dark, she will not see the rocks until it is too late.',
  ];
}

/** The diary in the lamp room: a short piece of backstory and a hint. */
export function diaryLines() {
  return [
    'Keeper\'s diary, last page: "The lens cracked in the gale of \'89. The spare prism fits the cradle — oil first, prism second, match last."',
    '"If the light ever dies in a storm, remember: a keeper\'s job is not to be fearless. It is to climb the stairs anyway."',
  ];
}
