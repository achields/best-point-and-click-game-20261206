// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and the ending.
//
// ?seed=N fixes the rain and lightning. ?shot=start|play|puzzle|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP, TITLE } from './config.js';
import { createRandom } from './random.js';
import { createState, resetState } from './state.js';
import { handleClick, hotspotsFor, stepWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, setHotspotProvider } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
// Debug hook for automated play-testing: the live state, read-only use.
window.__gameState = state;
state.rainSeed = seed % 1000;
const renderer = createRenderer(canvas);
const audio = createAudio();
setHotspotProvider((worldState) => hotspotsFor(worldState));

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, { hovered: null, hoveredItem: null });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, state);
  let screen = SCREEN_TITLE;
  let last = performance.now();
  let accumulator = 0;
  let litSoundPlayed = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetState(state);
    state.rainSeed = seed % 1000;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce(`${TITLE}. Playing. The lamp is dark and a ship is coming.`);
  }

  input.onClick = (x, y) => {
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      audio.click();
      startGame();
      return;
    }
    if (screen === SCREEN_END) {
      audio.click();
      startGame();
      return;
    }
    const hadItem = state.inventory.length;
    const wasLit = state.flags.lampLit;
    handleClick(state, x, y);
    if (state.inventory.length > hadItem) audio.pickup();
    else if (!wasLit && state.flags.lampLit) audio.lampLit();
    else audio.click();
  };

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP && screen === SCREEN_PLAY) {
      stepWorld(state, STEP);
      accumulator -= STEP;
      if (state.flags.lampLit && !litSoundPlayed) {
        litSoundPlayed = true;
        audio.lampLit();
        screen = SCREEN_END;
        announce('The light is lit. The ship is safe.');
      }
    }
    if (screen !== SCREEN_PLAY) accumulator = 0;
    if (screen === SCREEN_TITLE || screen === SCREEN_END) state.time += 1 / 60;
    renderer.draw(state, screen, input);
  }

  announce(`${TITLE}. Click to begin.`);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
