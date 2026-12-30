// Small helpers shared by the interactive infographics.
export const $ = (id) => document.getElementById(id);

// Turns a list of [x, y] points into the text an SVG line needs.
export const toPoints = (list) =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

// Runs `update` now, and again whenever one of the controls changes.
export function onChange(ids, update) {
  ids.forEach((id) => $(id).addEventListener("input", update));
  update();
}

// Shows a verdict such as "Stable" or "Chatter".
export function setStatus(id, good, text) {
  $(id).textContent = `${good ? "✓" : "✕"} ${text}`;
  $(id).classList.toggle("status--bad", !good);
}
