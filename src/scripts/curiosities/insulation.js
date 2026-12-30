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
