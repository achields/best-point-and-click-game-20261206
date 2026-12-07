// The painter: every scene is drawn with canvas shapes — storm sky, sea,
// the lighthouse, the cottage fire, the great lens — plus Wren herself,
// the rain, the dialogue bar and the inventory strip. No images are loaded,
// so the game can never fail on a missing file.
import {
  DIALOGUE_BOX,
  GROUND,
  INVENTORY_BAR,
  INVENTORY_SLOT,
  ITEM_BRASS_KEY,
  ITEM_MATCHES,
  ITEM_OIL_CAN,
  ITEM_PRISM,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  TITLE,
} from './config.js';
import { ITEM_INFO, currentDialogueLine } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

/** Wren, the young keeper: a yellow raincoat, a hood, and a satchel. */
function drawWren(ctx, x, groundY, facing, walking, phase) {
  const bob = walking ? Math.sin(phase) * 3 : 0;
  const legSwing = walking ? Math.sin(phase) * 8 : 0;
  ctx.save();
  ctx.translate(x, groundY + bob);
  ctx.scale(facing, 1);
  // Legs and boots.
  ctx.fillStyle = '#3a2f28';
  ctx.fillRect(-9 + legSwing, -26, 7, 26);
  ctx.fillRect(2 - legSwing, -26, 7, 26);
  ctx.fillStyle = '#1f1a16';
  ctx.fillRect(-11 + legSwing, -6, 11, 6);
  ctx.fillRect(0 - legSwing, -6, 11, 6);
  // Yellow raincoat.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(16, -24);
  ctx.lineTo(20, 8);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d99e04';
  ctx.fillRect(-20, -24, 40, 5);
  // Hood and face.
  ctx.fillStyle = '#f2b705';
  ellipse(ctx, 0, -58, 15, 15);
  ctx.fillStyle = '#f6c98a';
  ellipse(ctx, 4, -56, 9, 9);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(8, -60, 3, 3);
  // Satchel.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-24, -40, 10, 14);
  ctx.restore();
}

/** Maren, the retired keeper, wrapped in a shawl by the fire. */
function drawMaren(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#5b3a6e';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-20, -62);
  ctx.lineTo(20, -62);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e6bb0';
  ctx.beginPath();
  ctx.moveTo(-22, -58);
  ctx.lineTo(22, -58);
  ctx.lineTo(14, -30);
  ctx.lineTo(-14, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, -74, 12, 12);
  ctx.fillStyle = '#cfd0d3';
  ellipse(ctx, 0, -82, 13, 8);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-5, -76, 3, 3);
  ctx.fillRect(3, -76, 3, 3);
  ctx.restore();
}

/** Captain Beak, a gull with opinions, perched on the fence. */
function drawGull(ctx, x, y, time) {
  const hop = Math.sin(time * 2) * 2;
  ctx.save();
  ctx.translate(x, y + hop);
  ctx.fillStyle = '#f4f6f8';
  ellipse(ctx, 0, 0, 26, 16);
  ellipse(ctx, 18, -14, 12, 10);
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(28, -16);
  ctx.lineTo(40, -12);
  ctx.lineTo(28, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(20, -18, 3, 3);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-26, -18, -30, -2);
  ctx.quadraticCurveTo(-18, 2, -8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Rain streaks, seeded so a screenshot seed paints the same storm. */
function drawRain(ctx, seed, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 90; i += 1) {
    const pseudo = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    const frac = pseudo - Math.floor(pseudo);
    const x = (frac * 1400 + time * 320) % 1400 - 60;
    const y = ((frac * 977 + time * 520) % 800) - 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 22);
    ctx.stroke();
  }
  ctx.restore();
}

/** A lightning flash: the sky briefly goes pale, on a slow cycle. */
function lightningAlpha(time) {
  const cycle = time % 9;
  if (cycle > 0.2 && cycle < 0.35) return 0.25;
  if (cycle >= 0.35 && cycle < 0.5) return 0.1;
  return 0;
}

function drawSea(ctx, time) {
  const sea = ctx.createLinearGradient(0, 400, 0, 640);
  sea.addColorStop(0, '#16324a');
  sea.addColorStop(1, '#0a1a2a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 400, STAGE_WIDTH, 240);
  ctx.strokeStyle = 'rgba(180, 215, 240, 0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 430 + row * 38;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 16) {
      const wave = Math.sin(x / 90 + time * 1.4 + row * 1.7) * 7;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

function drawShip(ctx, time, lit) {
  const bob = Math.sin(time * 1.1) * 4;
  const x = 150;
  const y = 372 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 22);
  ctx.lineTo(-52, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-6, -78, 5, 78);
  ctx.fillRect(18, -62, 5, 62);
  ctx.fillStyle = lit ? '#ffe9a8' : '#c9b18a';
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.lineTo(52, -60);
  ctx.lineTo(0, -44);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -58);
  ctx.lineTo(58, -46);
  ctx.lineTo(24, -32);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, -40, -6, 5, 5);
    ellipse(ctx, 40, -6, 5, 5);
  }
  ctx.restore();
}

function drawLighthouse(ctx, time, lit) {
  const x = 640;
  ctx.save();
  ctx.translate(x, 0);
  // Tower: white bands over red, tapering.
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-58, 560);
  ctx.lineTo(-34, 180);
  ctx.lineTo(34, 180);
  ctx.lineTo(58, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3372e';
  ctx.beginPath();
  ctx.moveTo(-50, 440);
  ctx.lineTo(-42, 340);
  ctx.lineTo(42, 340);
  ctx.lineTo(50, 440);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3372e';
  ctx.beginPath();
  ctx.moveTo(-38, 250);
  ctx.lineTo(-34, 180);
  ctx.lineTo(34, 180);
  ctx.lineTo(38, 250);
  ctx.closePath();
  ctx.fill();
  // Gallery and lamp room.
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(-52, 168, 104, 14);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-40, 116, 80, 52);
  ctx.fillStyle = lit ? '#fff3c4' : '#3a3428';
  ctx.fillRect(-32, 122, 64, 40);
  ctx.strokeStyle = '#2b2b30';
  ctx.lineWidth = 4;
  ctx.strokeRect(-40, 116, 80, 52);
  ctx.beginPath();
  ctx.moveTo(-46, 116);
  ctx.lineTo(0, 92);
  ctx.lineTo(46, 116);
  ctx.closePath();
  ctx.fillStyle = '#2b2b30';
  ctx.fill();
  // Door.
  ctx.fillStyle = '#4a2f1d';
  roundRect(ctx, -22, 470, 44, 90, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, 12, 516, 4, 4);
  // The beam, sweeping the sea when the lamp is lit.
  if (lit) {
    const angle = Math.sin(time * 0.5) * 0.35;
    ctx.save();
    ctx.translate(0, 142);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(900, -90);
    ctx.lineTo(900, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(0, 142);
    ctx.rotate(Math.PI - angle);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(500, -70);
    ctx.lineTo(500, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawCliff(state, ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1b2a44');
  sky.addColorStop(0.6, '#3c4a63');
  sky.addColorStop(1, '#6b5a52');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 420);
  const flash = lightningAlpha(state.time);
  if (flash > 0) {
    ctx.fillStyle = `rgba(230, 238, 255, ${flash})`;
    ctx.fillRect(0, 0, STAGE_WIDTH, 420);
  }
  drawSea(ctx, state.time);
  drawShip(ctx, state.time, state.flags.lampLit);
  // Distant headland.
  ctx.fillStyle = '#131c2b';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(180, 330);
  ctx.lineTo(360, 400);
  ctx.closePath();
  ctx.fill();
  // Cliff ground.
  ctx.fillStyle = '#2e3b2f';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(400, 440, 760, 480);
  ctx.quadraticCurveTo(1080, 520, 1280, 470);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#243024';
  ctx.fillRect(0, 620, STAGE_WIDTH, 20);
  // Cottage silhouette at the left.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(110, 400, 150, 160);
  ctx.fillStyle = '#2e1f14';
  ctx.beginPath();
  ctx.moveTo(95, 402);
  ctx.lineTo(185, 340);
  ctx.lineTo(275, 402);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  ctx.fillRect(150, 440, 34, 40);
  ctx.fillRect(215, 440, 34, 40);
  // Fence with the gull.
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(830, 470);
  ctx.lineTo(1080, 470);
  ctx.moveTo(830, 510);
  ctx.lineTo(1080, 510);
  ctx.stroke();
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(836, 440, 10, 90);
  ctx.fillRect(1064, 440, 10, 90);
  drawGull(ctx, 950, 448, state.time);
  // The oil can, glinting by the fence.
  if (!state.inventory.includes(ITEM_OIL_CAN) || state.flags.tankFilled) {
    if (!state.inventory.includes(ITEM_OIL_CAN)) {
      ctx.fillStyle = '#8a8f96';
      roundRect(ctx, 985, 512, 44, 36, 6);
      ctx.fill();
      ctx.fillStyle = '#6d7278';
      ctx.fillRect(1020, 500, 18, 10);
      ctx.fillStyle = '#ffd76a';
      ellipse(ctx, 1007, 520, 4, 4);
    }
  }
  // Signpost.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(370, 440, 10, 120);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(330, 436, 90, 26);
  drawLighthouse(ctx, state.time, state.flags.lampLit);
  drawRain(ctx, state.rainSeed, state.time);
}

function drawCottage(state, ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#6b4a2f');
  wall.addColorStop(1, '#4a3220');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, 640);
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(0, 0, STAGE_WIDTH, 26);
  // A framed painting of a ship, a wall clock, and a shelf of jars, so
  // the upper wall is lived-in, not empty.
  ctx.fillStyle = '#2e1f14';
  ctx.fillRect(880, 110, 190, 130);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(890, 120, 170, 110);
  ctx.fillStyle = '#c9b18a';
  ctx.beginPath();
  ctx.moveTo(930, 210);
  ctx.lineTo(1010, 210);
  ctx.lineTo(995, 225);
  ctx.lineTo(945, 225);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(975, 130);
  ctx.lineTo(1005, 200);
  ctx.lineTo(945, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ellipse(ctx, 420, 150, 46, 46);
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(420, 150, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(420, 150);
  ctx.lineTo(420, 118);
  ctx.moveTo(420, 150);
  ctx.lineTo(442, 162);
  ctx.stroke();
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(1080, 250, 160, 12);
  for (const [jx, jh, jc] of [[1095, 34, '#7a8a4a'], [1135, 44, '#a34a3a'], [1180, 30, '#4a6a8a']]) {
    ctx.fillStyle = jc;
    roundRect(ctx, jx, 250 - jh, 28, jh, 5);
    ctx.fill();
  }
  // A hanging lantern by the door, swaying gently.
  const sway = Math.sin(state.time * 0.8) * 4;
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 26);
  ctx.lineTo(120 + sway, 90);
  ctx.stroke();
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, 100 + sway, 90, 40, 56, 6);
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  ellipse(ctx, 120 + sway, 118, 12, 16);
  // Window with the storm outside.
  ctx.fillStyle = '#2b3a55';
  roundRect(ctx, 620, 210, 130, 130, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 6;
  ctx.strokeRect(620, 210, 130, 130);
  ctx.beginPath();
  ctx.moveTo(685, 210);
  ctx.lineTo(685, 340);
  ctx.moveTo(620, 275);
  ctx.lineTo(750, 275);
  ctx.stroke();
  ctx.fillStyle = '#dfe9f5';
  ellipse(ctx, 655, 240, 10, 10);
  // Fireplace with a living fire.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(170, 300, 200, 260);
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(205, 400, 130, 160);
  const flame = 26 + Math.sin(state.time * 7) * 6;
  ctx.fillStyle = '#e8762a';
  ctx.beginPath();
  ctx.moveTo(240, 470);
  ctx.quadraticCurveTo(230, 430, 270, 400);
  ctx.quadraticCurveTo(310, 430, 300, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, 270, 452, flame * 0.55, flame * 0.7);
  const glow = ctx.createRadialGradient(270, 430, 10, 270, 430, 260);
  glow.addColorStop(0, 'rgba(242, 150, 60, 0.35)');
  glow.addColorStop(1, 'rgba(242, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 180, 640, 460);
  // Mantel with the matches.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(160, 288, 220, 18);
  if (!state.inventory.includes(ITEM_MATCHES)) {
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(1030, 330, 46, 26);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(1030, 330, 46, 10);
  }
  // Chest by the fire.
  ctx.fillStyle = '#6e4526';
  roundRect(ctx, 240, 450, 170, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#54341c';
  ctx.fillRect(240, 496, 170, 10);
  ctx.fillStyle = state.flags.chestOpen ? '#2b1a0e' : '#d9a441';
  ctx.fillRect(315, 486, 20, 24);
  if (state.flags.chestOpen) {
    ctx.fillStyle = '#1c130c';
    ctx.fillRect(255, 440, 140, 22);
  }
  // Doormat.
  ctx.fillStyle = state.flags.matLifted ? '#7a5a38' : '#8a6a44';
  roundRect(ctx, 560, 520, 160, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#5d4630';
  text(ctx, 'WELCOME', 640, 546, 'bold 16px Georgia, serif', '#e8d9b0', 'center');
  if (state.flags.matLifted && !state.inventory.includes(ITEM_BRASS_KEY)) {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, 700, 540, 6, 6);
  }
  // Oil barrel.
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 1080, 470, 100, 90, 10);
  ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(1080, 500, 100, 8);
  ctx.fillRect(1080, 528, 100, 8);
  // Floor and rug.
  ctx.fillStyle = '#2e1f14';
  ctx.fillRect(0, 560, STAGE_WIDTH, 80);
  ctx.fillStyle = '#7a2e2e';
  ellipse(ctx, 640, 600, 260, 26);
  ctx.fillStyle = '#a34a3a';
  ellipse(ctx, 640, 600, 200, 18);
  drawMaren(ctx, 900, 560);
}

function drawLampRoom(state, ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#2c2f3a');
  wall.addColorStop(1, '#171922');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, 640);
  // Round windows with the storm.
  for (const wx of [220, 1060]) {
    ctx.fillStyle = '#2b3a55';
    ellipse(ctx, wx, 180, 74, 74);
    ctx.strokeStyle = '#3a3f4d';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(wx, 180, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190, 210, 235, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 40, 160);
    ctx.lineTo(wx - 48, 182);
    ctx.moveTo(wx + 10, 150);
    ctx.lineTo(wx + 2, 172);
    ctx.stroke();
  }
  // The great lens on its pedestal.
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(560, 420, 160, 140);
  ctx.fillStyle = '#2b2e38';
  ctx.fillRect(540, 540, 200, 20);
  const lensGlow = state.flags.lampLit
    ? 'rgba(255, 240, 180, 0.9)'
    : state.flags.prismFitted
      ? 'rgba(180, 220, 255, 0.25)'
      : 'rgba(120, 130, 150, 0.18)';
  ctx.fillStyle = lensGlow;
  ellipse(ctx, 640, 260, 110, 130);
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 260, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 260, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 260, 52, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.prismFitted) {
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(600, 200);
    ctx.lineTo(680, 320);
    ctx.stroke();
  } else {
    // The prism, catching light.
    ctx.fillStyle = 'rgba(190, 230, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(640, 210);
    ctx.lineTo(668, 260);
    ctx.lineTo(640, 310);
    ctx.lineTo(612, 260);
    ctx.closePath();
    ctx.fill();
  }
  // The lamp wick and flame.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(632, 380, 16, 40);
  if (state.flags.lampLit) {
    const flame = 18 + Math.sin(state.time * 9) * 4;
    ctx.fillStyle = '#f2c14e';
    ellipse(ctx, 640, 366, 12, flame);
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 640, 372, 6, flame * 0.55);
    const glow = ctx.createRadialGradient(640, 360, 10, 640, 360, 420);
    glow.addColorStop(0, 'rgba(255, 220, 120, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(180, 0, 920, 640);
    // Beam out of the round windows.
    ctx.fillStyle = 'rgba(255, 240, 180, 0.25)';
    ctx.beginPath();
    ctx.moveTo(220, 180);
    ctx.lineTo(40, 80);
    ctx.lineTo(40, 280);
    ctx.closePath();
    ctx.fill();
  }
  // Oil tank.
  ctx.fillStyle = '#5d6b7a';
  roundRect(ctx, 220, 400, 140, 160, 12);
  ctx.fill();
  ctx.fillStyle = '#46525f';
  ctx.fillRect(220, 440, 140, 10);
  ctx.fillRect(220, 500, 140, 10);
  ctx.fillStyle = state.flags.tankFilled ? '#2e4a2e' : '#8a2f2f';
  ellipse(ctx, 290, 430, 40, 10);
  text(ctx, state.flags.tankFilled ? 'FULL' : 'EMPTY', 290, 470, 'bold 15px Georgia, serif', '#e8e2d4', 'center');
  // Desk with the diary.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(920, 460, 180, 100);
  ctx.fillStyle = '#33241a';
  ctx.fillRect(920, 460, 180, 12);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(1000, 448);
  ctx.rotate(-0.08);
  ctx.fillRect(-45, -28, 90, 56);
  ctx.strokeStyle = '#7a2e2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-38, -10);
  ctx.lineTo(38, -10);
  ctx.moveTo(-38, 4);
  ctx.lineTo(38, 4);
  ctx.moveTo(-38, 18);
  ctx.lineTo(20, 18);
  ctx.stroke();
  ctx.restore();
  // Floor.
  ctx.fillStyle = '#12131a';
  ctx.fillRect(0, 560, STAGE_WIDTH, 80);
}

/** A small painted icon for an inventory item. */
function drawItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_OIL_CAN) {
    ctx.fillStyle = '#8a8f96';
    roundRect(ctx, -18, -12, 36, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#6d7278';
    ctx.fillRect(12, -20, 12, 8);
    ctx.fillStyle = '#ffd76a';
    ellipse(ctx, 0, 2, 4, 4);
  } else if (item === ITEM_BRASS_KEY) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-6, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (item === ITEM_PRISM) {
    ctx.fillStyle = 'rgba(190, 230, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, 20);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (item === ITEM_MATCHES) {
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(-18, -12, 36, 24);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-18, -12, 36, 9);
    ctx.fillStyle = '#2b2118';
    text(ctx, 'MATCHES', 0, 8, 'bold 8px sans-serif', '#f4ead2', 'center');
  }
  ctx.restore();
}

/** The pulsing glow that marks what can be used, and its label. */
function drawHotspotHints(state, ctx, hovered) {
  const pulse = 0.5 + Math.sin(state.time * 3) * 0.5;
  // Hotspots come from the world module through the renderer's hotspot
  // provider, set in main.js (this avoids an import cycle).
  const spots = currentHotspots(state);
  for (const spot of spots) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const isHover = hovered && hovered.id === spot.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.9 : 0.35 + pulse * 0.25;
    ctx.strokeStyle = isHover ? '#ffd76a' : '#ffffff';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.restore();
    if (isHover) {
      const label = spot.label;
      ctx.font = 'bold 15px Georgia, serif';
      const width = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(20, 20, 28, 0.9)';
      roundRect(ctx, cx - width / 2, spot.y - 34, width, 26, 6);
      ctx.fill();
      text(ctx, label, cx, spot.y - 15, 'bold 15px Georgia, serif', '#ffe9a8', 'center');
    }
  }
}

// Set by main.js so the renderer can ask the world for hotspots without an
// import cycle (world.js imports nothing from render.js).
let hotspotProvider = null;
export function setHotspotProvider(provider) {
  hotspotProvider = provider;
}
function currentHotspots(state) {
  return hotspotProvider ? hotspotProvider(state) : [];
}

function drawDialogue(state, ctx) {
  const line = currentDialogueLine(state);
  if (!line) return;
  ctx.fillStyle = 'rgba(16, 16, 24, 0.92)';
  roundRect(ctx, DIALOGUE_BOX.x, DIALOGUE_BOX.y, DIALOGUE_BOX.w, DIALOGUE_BOX.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOGUE_BOX.x, DIALOGUE_BOX.y, DIALOGUE_BOX.w, DIALOGUE_BOX.h, 12);
  ctx.stroke();
  text(ctx, line.speaker, DIALOGUE_BOX.x + 24, DIALOGUE_BOX.y + 30, 'bold 18px Georgia, serif', '#ffd76a');
  const words = line.text.split(' ');
  const lines = [];
  let current = '';
  ctx.font = '17px Georgia, serif';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > DIALOGUE_BOX.w - 48 && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  lines.slice(0, 2).forEach((row, index) => {
    text(ctx, row, DIALOGUE_BOX.x + 24, DIALOGUE_BOX.y + 58 + index * 24, '17px Georgia, serif', '#f4ead2');
  });
  text(ctx, 'click to continue ▸', DIALOGUE_BOX.x + DIALOGUE_BOX.w - 24, DIALOGUE_BOX.y + DIALOGUE_BOX.h - 12, '13px Georgia, serif', '#9a8f7a', 'right');
}

function drawInventory(state, ctx, hoveredItem) {
  ctx.fillStyle = '#14141c';
  ctx.fillRect(INVENTORY_BAR.x, INVENTORY_BAR.y, INVENTORY_BAR.w, INVENTORY_BAR.h);
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(INVENTORY_BAR.x, INVENTORY_BAR.y, INVENTORY_BAR.w, 2);
  text(ctx, 'Satchel', 24, INVENTORY_BAR.y + 26, 'bold 14px Georgia, serif', '#9a8f7a');
  state.inventory.forEach((item, index) => {
    const x = 110 + index * (INVENTORY_SLOT + 10);
    const y = INVENTORY_BAR.y + 8;
    const isSelected = state.selectedItem === item;
    const isHover = hoveredItem === item;
    ctx.fillStyle = isSelected ? '#3a2f1a' : isHover ? '#23232e' : '#1d1d26';
    roundRect(ctx, x, y, INVENTORY_SLOT, INVENTORY_SLOT, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffd76a' : '#4a4a55';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    roundRect(ctx, x, y, INVENTORY_SLOT, INVENTORY_SLOT, 8);
    ctx.stroke();
    drawItemIcon(ctx, item, x + INVENTORY_SLOT / 2, y + INVENTORY_SLOT / 2 - 4);
    text(ctx, ITEM_INFO[item].name, x + INVENTORY_SLOT / 2, y + INVENTORY_SLOT - 8, '11px Georgia, serif', '#e8e2d4', 'center');
  });
  // Objective and message on the right of the strip.
  const hint = state.selectedItem
    ? `Using: ${ITEM_INFO[state.selectedItem].name} — click something to use it on.`
    : state.message || state.objective;
  ctx.font = '14px Georgia, serif';
  const maxWidth = 1280 - 110 - state.inventory.length * (INVENTORY_SLOT + 10) - 200;
  const words = hint.split(' ');
  let line = '';
  let shown = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > Math.max(200, maxWidth) && line) break;
    line = trial;
    shown = trial;
  }
  text(ctx, shown, 110 + state.inventory.length * (INVENTORY_SLOT + 10) + 16, INVENTORY_BAR.y + 34, '14px Georgia, serif', '#c9bfa8');
  text(ctx, state.objective, 110 + state.inventory.length * (INVENTORY_SLOT + 10) + 16, INVENTORY_BAR.y + 58, '13px Georgia, serif', '#8a8272');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.58)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  text(ctx, TITLE, STAGE_WIDTH / 2, 210, 'bold 54px Georgia, serif', '#ffe9a8', 'center');
  text(ctx, 'A point and click adventure on Gull Rock', STAGE_WIDTH / 2, 258, 'italic 22px Georgia, serif', '#d8cdb2', 'center');
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(440, 290);
  ctx.lineTo(840, 290);
  ctx.stroke();
  text(ctx, 'The lamp is dark. A ship is coming. The rocks are waiting.', STAGE_WIDTH / 2, 330, '18px Georgia, serif', '#f4ead2', 'center');
  text(ctx, 'Click to walk. Click people and things to talk and use them.', STAGE_WIDTH / 2, 362, '16px Georgia, serif', '#b8ac93', 'center');
  text(ctx, 'Pick up what you need — oil, a key, a prism, a match — and light the lamp.', STAGE_WIDTH / 2, 390, '16px Georgia, serif', '#b8ac93', 'center');
  const pulse = 0.6 + Math.sin(state.time * 2.5) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, '— CLICK TO BEGIN —', STAGE_WIDTH / 2, 470, 'bold 22px Georgia, serif', '#ffd76a', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'An original story. Painted with code, no images borrowed.', STAGE_WIDTH / 2, 660, '13px Georgia, serif', '#8a8272', 'center');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  text(ctx, 'THE LIGHT IS LIT', STAGE_WIDTH / 2, 250, 'bold 56px Georgia, serif', '#ffe9a8', 'center');
  text(ctx, 'The beam sweeps the sea, the ship turns away from the rocks,', STAGE_WIDTH / 2, 310, '20px Georgia, serif', '#f4ead2', 'center');
  text(ctx, 'and Gull Rock keeps its promise for one more night.', STAGE_WIDTH / 2, 342, '20px Georgia, serif', '#f4ead2', 'center');
  text(ctx, 'Wren, Keeper of Gull Rock', STAGE_WIDTH / 2, 400, 'italic 20px Georgia, serif', '#d8cdb2', 'center');
  const pulse = 0.6 + Math.sin(state.time * 2.5) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, '— CLICK TO PLAY AGAIN —', STAGE_WIDTH / 2, 480, 'bold 20px Georgia, serif', '#ffd76a', 'center');
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = STAGE_WIDTH;
  canvas.height = STAGE_HEIGHT;

  function draw(state, screen, input) {
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    if (state.scene === SCENE_CLIFF) drawCliff(state, ctx);
    else if (state.scene === SCENE_COTTAGE) drawCottage(state, ctx);
    else drawLampRoom(state, ctx);
    drawWren(ctx, state.playerX, GROUND[state.scene], state.facing, state.walking, state.walkPhase);
    drawHotspotHints(state, ctx, input?.hovered ?? null);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state);
    else if (screen === SCREEN_END) drawEnd(ctx, state);
    drawDialogue(state, ctx);
    drawInventory(state, ctx, input?.hoveredItem ?? null);
    // Scene name, top left.
    const sceneName = state.scene === SCENE_CLIFF ? 'Gull Rock — the cliff path' : state.scene === SCENE_COTTAGE ? "Maren's cottage" : 'The lamp room';
    text(ctx, sceneName, 20, 34, 'bold 16px Georgia, serif', 'rgba(232, 226, 212, 0.85)');
  }

  return { draw };
}
