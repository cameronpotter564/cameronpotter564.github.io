import { $, toPoints, onChange, setStatus } from "./helpers";
import { limit, simulate } from "./chatter-model";

const X = (rpm) => 52 + ((rpm - 4000) / 30000) * 416;
const Y = (depth) => 280 - (Math.min(depth, 6) / 6) * 260;

// Draw the lobes once.
const edge = [];
for (let rpm = 4000; rpm <= 34000; rpm += 50) edge.push([X(rpm), Y(limit(rpm))]);
$("lobe-line").setAttribute("points", toPoints(edge));
$("lobe-area").setAttribute("points", toPoints([[X(4000), 20], ...edge, [X(34000), 20]]));

onChange(["speed", "depth"], () => {
  const rpm = +$("speed").value;
  const depth = +$("depth").value;
  const stable = depth < limit(rpm);
  $("speed-value").textContent = `${rpm.toLocaleString("en-US")} rpm`;
  $("depth-value").textContent = `${depth.toFixed(1)}× safe depth`;
  // 1,500 Hz and 3 teeth, the example tool on the page.
  $("waves").textContent = ((60 * 1500) / (3 * rpm)).toFixed(1);
  $("dot").setAttribute("cx", X(rpm));
  $("dot").setAttribute("cy", Y(depth));
  setStatus("verdict", stable, stable ? "Stable: the vibration dies out" : "Chatter: the vibration feeds itself");

  // The real tool stops growing once it bounces out of the cut, so cap it.
  const path = simulate(rpm, depth)
    .filter((_, i) => i % 8 === 0)
    .map((p, i, all) => [(i / (all.length - 1)) * 480, 50 - Math.max(-2, Math.min(2, p)) * 22]);
  $("trace").setAttribute("points", toPoints(path));
  $("trace").classList.toggle("bad", !stable);
});

// Sweet spots: speeds where a whole number of vibrations fits between teeth.
onChange(["tool-hz", "tool-teeth"], () => {
  const hz = +$("tool-hz").value;
  const teeth = +$("tool-teeth").value;
  $("tool-hz-value").textContent = `${hz.toLocaleString("en-US")} Hz`;
  $("tool-teeth-value").textContent = teeth;
  const speeds = [1, 2, 3, 4, 5].map((waves) => Math.round((60 * hz) / (teeth * waves)));
  $("sweet").textContent = `${speeds.map((s) => s.toLocaleString("en-US")).join(", ")} rpm`;
});
