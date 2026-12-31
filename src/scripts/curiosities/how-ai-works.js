import { $, toPoints, onChange } from "./helpers";

// 1. The gate circuits. Each transistor in the page's drawings says which type it
// is, what drives its gate, and what its two ends touch. This works out the voltage
// on every wire from that, the same way the real circuit would.
function solve(circuit, inputs) {
  const volts = { power: 1, ground: 0, ...inputs };
  const fets = [...circuit.querySelectorAll(".fet")];
  const isOn = ({ dataset }) => volts[dataset.gate] === (dataset.type === "n" ? 1 : 0);
  for (let changed = true; changed; ) {
    changed = false;
    fets.filter(isOn).forEach(({ dataset }) => {
      const [a, b] = dataset.ends.split(" ");
      if (a in volts === b in volts) return;
      if (a in volts) volts[b] = volts[a];
      else volts[a] = volts[b];
      changed = true;
    });
  }
  return { volts, fets, isOn };
}

document.querySelectorAll(".gate").forEach((gate) => {
  const rows = [...gate.querySelectorAll("button")];
  const show = (row) => {
    const { volts, fets, isOn } = solve(gate, { A: +row.dataset.a, B: +row.dataset.b });
    gate.querySelectorAll("[data-net]").forEach((wire) => {
      const v = volts[wire.dataset.net];
      wire.classList.toggle("is-one", v === 1);
      wire.classList.toggle("is-zero", v === 0);
    });
    fets.forEach((fet) => {
      fet.classList.toggle("on", isOn(fet));
      fet.classList.toggle("off", !isOn(fet));
    });
    rows.forEach((r) => r.setAttribute("aria-pressed", r === row));
    gate.querySelector(".gate__why").textContent = volts.out
      ? "Path to power, so Out = 1"
      : "Path to ground, so Out = 0";
  };
  rows.forEach((row) => row.addEventListener("click", () => show(row)));
  show(rows[rows.length - 1]);
});

// 2. Adding with nothing but NAND gates.
const nand = (a, b) => (a && b ? 0 : 1);
function addBits(a, b, carry) {
  const n1 = nand(a, b);
  const half = nand(nand(a, n1), nand(b, n1)); // a XOR b
  const n2 = nand(half, carry);
  return [nand(nand(half, n2), nand(carry, n2)), nand(n1, n2)];
}
onChange(["add-a", "add-b"], () => {
  const a = +$("add-a").value;
  const b = +$("add-b").value;
  const bits = [];
  let carry = 0;
  for (let i = 0; i < 4; i++) {
    let sum;
    [sum, carry] = addBits((a >> i) & 1, (b >> i) & 1, carry);
    bits.unshift(sum);
  }
  bits.unshift(carry);
  const binary = (n, width) => n.toString(2).padStart(width, "0");
  $("add-a-value").textContent = a;
  $("add-b-value").textContent = b;
  $("sum").textContent = `  ${binary(a, 4)}   (${a})\n+ ${binary(b, 4)}   (${b})\n${bits.join("").padStart(6)}   (${parseInt(bits.join(""), 2)})`;
});

// 3. Choosing the next word: scores become chances (this step is called softmax).
const words = [["road", 3.2], ["track", 2.9], ["floor", 1.6], ["moon", 0.4], ["spoon", -1.2]];
onChange(["temperature"], () => {
  const t = +$("temperature").value;
  const powers = words.map(([, score]) => Math.exp(score / t));
  const total = powers.reduce((x, y) => x + y);
  $("temperature-value").textContent = t.toFixed(1);
  words.forEach(([word], i) => {
    const chance = (powers[i] / total) * 100;
    $(`bar-${word}`).style.width = `${chance * 0.8}%`;
    $(`chance-${word}`).textContent = chance < 1 ? "<1%" : `${Math.round(chance)}%`;
  });
});

// 4. One column of addition, wired the way the drawing shows.
onChange(["col-a", "col-b", "col-c"], () => {
  const [a, b, c] = ["col-a", "col-b", "col-c"].map((id) => +$(id).checked);
  const h = a ^ b;
  const p = h & c;
  const q = a & b;
  const nets = { a, b, c, h, p, q, sum: h ^ c, carry: p | q };
  $("adder").querySelectorAll("[data-net]").forEach((wire) => {
    wire.classList.toggle("is-one", nets[wire.dataset.net] === 1);
    wire.classList.toggle("is-zero", nets[wire.dataset.net] === 0);
  });
  $("col-text").textContent = `${a} + ${b} + ${c} = ${a + b + c}, so write ${nets.sum} and carry ${nets.carry}`;
});

// 5. One neuron with two inputs. Its "curve" squeezes any total into 0 to 1.
const PATTERNS = {
  "0001": "an AND gate", "0111": "an OR gate", "1110": "a NAND gate", "1000": "a NOR gate",
  "0011": "a wire from input 1", "0101": "a wire from input 2",
  "1100": "a NOT gate on input 1", "1010": "a NOT gate on input 2",
  "0000": "a neuron that never fires", "1111": "a neuron that always fires",
};
onChange(["w1", "w2", "bias"], () => {
  const [w1, w2, bias] = ["w1", "w2", "bias"].map((id) => +$(id).value);
  $("w1-value").textContent = w1;
  $("w2-value").textContent = w2;
  $("bias-value").textContent = bias;
  let pattern = "";
  [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([x1, x2], i) => {
    const out = 1 / (1 + Math.exp(-(x1 * w1 + x2 * w2 + bias)));
    pattern += out > 0.5 ? 1 : 0;
    $(`fire-${i}`).style.width = `${out * 75}%`;
    $(`fire-${i}-text`).textContent = out.toFixed(2);
  });
  $("neuron-is").textContent = PATTERNS[pattern]
    ? `Right now it acts like ${PATTERNS[pattern]}.`
    : "Right now it fires for only one mixed pair of inputs.";
});

// 6. Rolling downhill: ten steps on a simple valley with its bottom at 3.
const wrong = (dial) => (dial - 3) ** 2;
const DX = (dial) => 40 + ((dial + 1) / 8) * 420;
const DY = (loss) => 260 - (loss / 16) * 235;
const valley = [];
for (let dial = -1; dial <= 7; dial += 0.1) valley.push([DX(dial), DY(wrong(dial))]);
$("valley").setAttribute("points", toPoints(valley));
onChange(["rate"], () => {
  const rate = +$("rate").value;
  const spots = [0];
  for (let i = 0; i < 10; i++) {
    const slope = 2 * (spots[i] - 3);
    spots.push(spots[i] - rate * slope);
  }
  const seen = spots.filter((dial) => dial >= -1 && dial <= 7).map((dial) => [DX(dial), DY(wrong(dial))]);
  $("walk").setAttribute("points", toPoints(seen));
  $("walk-dots").innerHTML = seen.map(([x, y]) => `<circle class="dot" cx="${x}" cy="${y}" r="5" />`).join("");
  $("rate-value").textContent = rate.toFixed(2);
  const left = Math.abs(spots[10] - 3);
  $("rate-text").textContent =
    rate > 1 ? "Too big: every jump lands further from the bottom."
      : rate === 1 ? "It bounces from side to side forever."
        : left > 0.3 ? (rate < 0.5 ? "Too small: it still hasn’t reached the bottom." : "It keeps overshooting, so it’s slow to settle.")
          : rate > 0.5 ? "It overshoots, but settles at the bottom." : "It walks down and settles at the bottom.";
});
