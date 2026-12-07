// Tidekeeper — pointer input: map screen clicks to canvas space and find hotspots.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Convert a pointer event's client coordinates into the canvas's 1280x720 space,
// accounting for the canvas being letterboxed by CSS.
export function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / CANVAS_W, rect.height / CANVAS_H);
  const offsetX = (rect.width - CANVAS_W * scale) / 2;
  const offsetY = (rect.height - CANVAS_H * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

// The topmost hotspot containing the point, or null. Later hotspots win ties.
export function hotspotAt(spots, x, y) {
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}
