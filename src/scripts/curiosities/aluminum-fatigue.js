import { $, onChange } from "./helpers";

// Stress crowding at the edge of an oval hole that is 20 mm wide.
const HALF_WIDTH = 10; // mm
onChange(["tip"], () => {
  const radius = +$("tip").value;
  $("tip-value").textContent = `${radius.toFixed(1)} mm`;
  $("hole").setAttribute("ry", 6 * Math.sqrt(HALF_WIDTH * radius));
  $("kt").textContent = `${(1 + 2 * Math.sqrt(HALF_WIDTH / radius)).toFixed(1)} times`;
});
