import { $, toPoints, onChange } from "./helpers";

const PER_INCH = 3.2; // fiberglass batt
const heat = (inches) => ((40 * 100) / (PER_INCH * inches)) * 0.293; // watts, 100 sq ft, 40 °F difference
const X = (i) => 52 + ((i - 1) / 15) * 416;
const Y = (w) => 280 - (w / 400) * 260;

const curve = [];
for (let i = 1; i <= 16; i += 0.25) curve.push([X(i), Y(heat(i))]);
$("loss-line").setAttribute("points", toPoints(curve));

onChange(["inches"], () => {
  const inches = +$("inches").value;
  $("inches-value").textContent = `${inches} inch${inches === 1 ? "" : "es"}`;
  $("loss-dot").setAttribute("cx", X(inches));
  $("loss-dot").setAttribute("cy", Y(heat(inches)));
  $("r-total").textContent = `R-${(PER_INCH * inches).toFixed(0)}`;
  $("loss").textContent = `${Math.round(heat(inches))} W`;
  $("next-inch").textContent = `${Math.round(heat(inches) - heat(inches + 1))} W`;
});

// A whole wall: heat takes two side-by-side paths, one through the insulation
// and one through the studs.
const STUD = 3.5 * 1.41;
onChange(["cavity", "foam", "studs"], () => {
  const cavity = +$("cavity").value;
  const foam = +$("foam").value;
  const wood = +$("studs").value / 100;
  // [R-value, drawn width]. The insulation is always the third layer.
  const layers = [[0.68, 30], [0.45, 20], [cavity, 180], [0.68, 24], [foam * 5, foam * 35], [0.61, 16], [0.17, 30]];
  const others = layers.reduce((sum, [r], i) => sum + (i === 2 ? 0 : r), 0);
  const total = 1 / ((1 - wood) / (others + cavity) + wood / (others + STUD));

  $("foam-value").textContent = foam ? `${foam} inch${foam > 1 ? "es" : ""}` : "none";
  $("studs-value").textContent = `${Math.round(wood * 100)}%`;
  $("wall-r").textContent = `R-${total.toFixed(1)}`;
  $("wall-heat").textContent = `${Math.round(((100 * 40) / total) * 0.293)} W`;

  const scale = 430 / layers.reduce((sum, [, width]) => sum + width, 0);
  const colors = ["none", "#dfe3e8", "#fbe3b8", "#d8b98c", "#bfe6e8", "#aab1bd", "none"];
  let x = 40;
  let temp = 70;
  const line = [[x, 50]];
  $("wall-layers").innerHTML = layers.map(([r, width], i) => {
    const w = width * scale;
    if (i === 3) $("sheath").textContent = `${Math.round(temp)} °F`;
    const box = `<rect x="${x}" y="36" width="${w}" height="228" fill="${colors[i]}" />`;
    x += w;
    temp -= (40 * r) / (others + cavity);
    line.push([x, 50 + (70 - temp) * 5]);
    return box;
  }).join("");
  $("wall-line").setAttribute("points", toPoints(line));
});
