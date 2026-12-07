// Shared constants for The Last Light of Gull Rock.
// The canvas is a fixed 1280x720 stage, scaled to the window; the game is
// painted entirely with canvas shapes, so it needs no image or font files.
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const STEP = 1 / 60;
export const BEST_KEY = 'gull-rock-best-time';
export const TITLE = 'The Last Light of Gull Rock';

// Scenes the player can walk between.
export const SCENE_CLIFF = 'cliff';
export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

// Inventory item ids.
export const ITEM_OIL_CAN = 'oil-can';
export const ITEM_BRASS_KEY = 'brass-key';
export const ITEM_PRISM = 'prism';
export const ITEM_MATCHES = 'matches';

// The walkable ground line (y) of each scene, where Wren's feet rest.
export const GROUND = {
  [SCENE_CLIFF]: 560,
  [SCENE_COTTAGE]: 560,
  [SCENE_LAMP]: 560,
};

// Player movement.
export const WALK_SPEED = 260;
export const PLAYER_START_X = 640;

// Dialogue bar and inventory strip geometry (screen space).
export const DIALOGUE_BOX = { x: 90, y: 500, w: 1100, h: 104 };
export const INVENTORY_BAR = { x: 0, y: 640, w: 1280, h: 80 };
export const INVENTORY_SLOT = 64;
