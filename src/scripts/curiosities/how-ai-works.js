import { $, onChange } from "./helpers";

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
