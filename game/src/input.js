// Mouse input: hover tracking (the cursor that says what answers back),
// clicks converted into stage coordinates, and inventory selection.
import { INVENTORY_BAR, INVENTORY_SLOT, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { hotspotAt } from './world.js';

export function createInput(canvas, state) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hovered: null,
    hoveredItem: null,
    onClick: null,
  };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  /** The inventory slot under a stage point, or null. */
  function inventorySlotAt(x, y) {
    if (y < INVENTORY_BAR.y || y > INVENTORY_BAR.y + INVENTORY_BAR.h) return null;
    // Slots are drawn from x=110 in render.js; keep the hit-test identical.
    const startX = 110;
    const index = Math.floor((x - startX) / (INVENTORY_SLOT + 10));
    if (index < 0 || index >= state.inventory.length) return null;
    const slotX = startX + index * (INVENTORY_SLOT + 10);
    if (x < slotX || x > slotX + INVENTORY_SLOT) return null;
    return state.inventory[index];
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toStage(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.hoveredItem = inventorySlotAt(point.x, point.y);
    input.hovered = state.dialogue ? null : hotspotAt(state, point.x, point.y);
    canvas.style.cursor = input.hoveredItem || input.hovered ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -1;
    input.mouseY = -1;
    input.hovered = null;
    input.hoveredItem = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = toStage(event);
    if (state.dialogue) {
      input.onClick?.(point.x, point.y);
      return;
    }
    const item = inventorySlotAt(point.x, point.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      return;
    }
    input.onClick?.(point.x, point.y);
  });

  return input;
}
